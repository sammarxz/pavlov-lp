import { registraCarta } from '../componentes/modal.js';
import { ajustaPremissas, perdaMensal, premissas, projecao } from '../modelos/receita.js';
import { $ } from '../utils/dom.js';
import { meses, numero, reais } from '../utils/formato.js';
import { limita } from '../utils/matematica.js';

/* Carta com todas as premissas do simulador de receita recorrente. */
const PARTIDA = [
  { chave: 'mrr', rotulo: 'Receita recorrente mensal (MRR em R$)', min: 0, step: 1000 },
  { chave: 'churn', rotulo: 'Churn mensal de receita (%)', min: 0, max: 50, step: 0.1 },
  { chave: 'novo', rotulo: 'MRR de novos clientes por mês (R$)', min: 0, step: 500 },
];
const MELHORIAS = [
  { chave: 'conversaoAtual', rotulo: 'Conversão atual (%)', min: 0.1, max: 50, step: 0.1 },
  { chave: 'conversaoNova', rotulo: 'Conversão simulada (%)', min: 0.1, max: 100, step: 0.1 },
  { chave: 'reducao', rotulo: 'Redução relativa do churn (%)', min: 0, max: 100, step: 5 },
  { chave: 'expansao', rotulo: 'Novas fontes de receita recorrente (%)', min: 0, max: 50, step: 1 },
];
const PRAZOS = [1, 3, 6, 12];

const campo = ({ chave, rotulo, min, max, step }) => `
  <label class="campos__campo" for="s-${chave}">${rotulo}<input class="campos__entrada" id="s-${chave}" name="${chave}" type="number" inputmode="decimal" value="${premissas[chave]}" min="${min}" ${max ? `max="${max}"` : ''} step="${step}"></label>`;

const prazo = (n) => `
  <label><input class="prazos__radio" type="radio" name="prazo" value="${n}" ${premissas.prazo === n ? 'checked' : ''}><span class="prazos__opcao">${meses(n)}</span></label>`;

const HTML = () => `
  <h3>Ponto de partida</h3>
  <div class="campos">${PARTIDA.map(campo).join('')}</div>
  <p data-primeiro-mes></p>
  <button class="link" data-estavel>Simular MRR estável</button>
  <h3>Simule as melhorias</h3>
  <div class="campos">${MELHORIAS.map(campo).join('')}</div>
  <fieldset class="prazos"><legend class="prazos__titulo">Prazo pra atingir as metas</legend>${PRAZOS.map(prazo).join('')}</fieldset>
  <div class="resumo">
    <p>Receita adicional acumulada em 12 meses</p>
    <strong class="resumo__total titulo" data-ganho></strong>
    <dl class="resumo__lista" data-detalhes></dl>
  </div>
  <small>A cada mês, descontamos o churn do MRR anterior e somamos o novo MRR. O cenário atual mantém as taxas de hoje. No outro, as melhorias avançam em etapas iguais até o prazo escolhido. A expansão incide sobre o MRR principal de cada mês.</small>
  <small>¹ Mantemos tráfego, investimento em aquisição e ticket inicial constantes. Se a conversão dobrar, o CAC cai pela metade. ² Comparamos os dois cenários no mês 12. A simulação exclui o custo de implementação, o contrato com a Pavlov e o reinvestimento em aquisição.</small>`;

const porcento = (v) => `${v >= 0 ? '+' : ''}${numero(v * 100)}%`;

const primeiroMes = () => {
  const { novo } = premissas;
  const perda = perdaMensal();
  const saldo = novo - perda;
  const entra = novo ? `Entram ${reais(novo)} de MRR novo.` : 'Sem MRR novo.';
  const sai = perda ? `O churn leva ${reais(perda)}.` : 'Sem perdas por churn.';
  if (Math.abs(saldo) < 1) return `${entra} ${sai} O MRR fica estável.`;
  return `${entra} ${sai} O MRR ${saldo > 0 ? 'sobe' : 'cai'} ${reais(Math.abs(saldo))}.`;
};

const detalhes = () =>
  [
    ['Conversão', reais(projecao.ganhoConversao)],
    ['Retenção', reais(projecao.ganhoRetencao)],
    ['Novas receitas', reais(projecao.ganhoExpansao)],
    ['MRR no mês 12', reais(projecao.total.at(-1))],
    ['Variação do CAC¹', porcento(projecao.variacaoCac)],
    ['Variação do MRR no mês 12²', porcento(projecao.variacaoMrr)],
  ]
    .map(
      ([rotulo, valor]) =>
        `<div><dt class="resumo__rotulo">${rotulo}</dt><dd class="resumo__valor">${valor}</dd></div>`,
    )
    .join('');

const monta = (corpo) => {
  corpo.innerHTML = HTML();

  const mostra = () => {
    $('[data-ganho]', corpo).textContent = reais(projecao.ganho);
    $('[data-primeiro-mes]', corpo).textContent = primeiroMes();
    $('[data-detalhes]', corpo).innerHTML = detalhes();
  };

  /* `oninput` em vez de addEventListener: o corpo da janela é reaproveitado por todas as cartas */
  corpo.oninput = ({ target }) => {
    const { name, value, min, max } = target;
    if (!(name in premissas)) return;
    ajustaPremissas({ [name]: limita(Number(value) || 0, Number(min) || 0, max ? Number(max) : Infinity) });
    mostra();
  };

  $('[data-estavel]', corpo).addEventListener('click', () => {
    ajustaPremissas({ novo: Math.round(perdaMensal()) });
    $('#s-novo').value = premissas.novo;
    mostra();
  });
  mostra();
};

registraCarta('simulador', {
  titulo: 'Simulador de receita recorrente',
  cor: 'azul',
  largura: '780px',
  monta,
});
