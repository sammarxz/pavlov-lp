import { registraCarta } from '../componentes/modal.js';
import { ajustaProjetos, comparaOrdens, projetos, restauraExemplo } from '../modelos/prioridade.js';
import { $, $$ } from '../utils/dom.js';
import { reais, semanas } from '../utils/formato.js';
import { limita } from '../utils/matematica.js';

/* Carta "Como comparamos": os números por trás do duelo entre onboarding e pagamentos. */
const LIMITES = { receita: [0, 1e7], semanas: [1, 20] };

const campo = (projeto, medida, extra) => {
  const [min, max] = LIMITES[medida];
  const maximo = medida === 'semanas' ? `max="${max}"` : 'step="1000"';
  return `<input class="comparativo__entrada" ${extra} data-projeto="${projeto}" data-medida="${medida}" type="number" min="${min}" ${maximo} value="${projetos[projeto][medida]}">`;
};

const HTML = () => `
  <p>Dividimos a receita mensal adicional de cada projeto pelas semanas de engenharia. Quanto maior o valor por semana, mais custa adiar a entrega.</p>
  <div class="comparativo">
    <span></span><b>Refazer o onboarding</b><b>Recuperar pagamentos</b>
    <span>Confiança</span><i>Confiança média</i><i>Confiança alta</i>
    <label for="q-receita">Receita mensal potencial</label>
    ${campo('a', 'receita', 'id="q-receita"')}
    ${campo('b', 'receita', 'aria-label="Receita mensal potencial, recuperar pagamentos"')}
    <label for="q-semanas">Engenharia, em semanas</label>
    ${campo('a', 'semanas', 'id="q-semanas"')}
    ${campo('b', 'semanas', 'aria-label="Engenharia em semanas, recuperar pagamentos"')}
    <span>Receita por semana de engenharia</span>
    <strong class="comparativo__total" data-total="a"></strong>
    <strong class="comparativo__total" data-total="b"></strong>
  </div>
  <p data-conclusao aria-live="polite"></p>
  <button class="link" data-restaura>Restaurar exemplo</button>
  <small>O mesmo time entrega os dois projetos em sequência. Cada um gera todo o ganho estimado a partir da entrega, sem afetar o outro. Usamos 52 semanas por ano e 12 meses. Valores brutos, sem custos ou juros.</small>
  <small>A confiança é qualitativa e fica fora da conta. Neste exemplo, as recusas estão registradas. O efeito de mudar o onboarding ainda precisa de um teste. Os valores são hipóteses.</small>`;

const conclusao = () => {
  const { a, b } = projetos;
  if (!a.receita && !b.receita) return 'Sem receita adicional prevista, vale rever as duas hipóteses.';
  const { ganhoA, ganhoB, diferenca } = comparaOrdens();
  const desempate = diferenca ? '' : ' A confiança maior na recuperação de pagamentos desempata.';
  return `Até concluir as duas entregas, começar por pagamentos rende <b>${reais(ganhoB)}</b> em ${semanas(a.semanas)}. Começar pelo onboarding rende <b>${reais(ganhoA)}</b> em ${semanas(b.semanas)}. Depois disso, a receita mensal é igual nas duas ordens.${desempate}`;
};

const monta = (corpo) => {
  corpo.innerHTML = HTML();
  const entradas = $$('input', corpo);

  const mostra = () => {
    for (const total of $$('[data-total]', corpo)) {
      const { receita, semanas: prazo } = projetos[total.dataset.total];
      total.textContent = reais(receita / prazo);
    }
    $('[data-conclusao]', corpo).innerHTML = conclusao();
  };

  const le = () => {
    const lidos = { a: {}, b: {} };
    for (const { value, dataset } of entradas) {
      const [min, max] = LIMITES[dataset.medida];
      lidos[dataset.projeto][dataset.medida] = limita(Math.round(Number(value) || min), min, max);
    }
    ajustaProjetos(lidos);
    mostra();
  };

  for (const entrada of entradas) entrada.addEventListener('input', le);
  $('[data-restaura]', corpo).addEventListener('click', () => {
    restauraExemplo();
    for (const entrada of entradas) {
      entrada.value = projetos[entrada.dataset.projeto][entrada.dataset.medida];
    }
    mostra();
  });
  mostra();
};

registraCarta('comparamos', { titulo: 'Como comparamos', cor: 'laranja', largura: '760px', monta });
