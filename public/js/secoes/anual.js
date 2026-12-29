import { moeda, vagaDeMoeda } from '../componentes/moeda.js';
import { tocaSom } from '../componentes/som.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$, repete } from '../utils/dom.js';
import { meses, reais } from '../utils/formato.js';
import { mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';

/* Plano anual contra mensal: cada moeda é um mês pago. O anual cobra 10 e entrega 12. */
const PRECO_MENSAL = 120;
const MESES_NO_ANO = 12;
const MESES_COBRADOS = 10;
const PRECO_ANUAL = PRECO_MENSAL * MESES_COBRADOS;

const mensal = $('#pilha-m');
const anual = $('#pilha-a');
const controle = $('#meses');
const diferenca = $('#anual-dif');
const mensagem = $('#anual-msg');
const legenda = $('#pilha-leg');

const lugarVago = (n) =>
  `<i class="pilha__lugar pilha__lugar--vago" style="--n: ${n}">${vagaDeMoeda('pilha__desenho')}</i>`;
const lugarPago = (n) =>
  `<i class="pilha__lugar pilha__lugar--moeda" style="--n: ${n}">${moeda('pilha__desenho')}</i>`;

mensal.innerHTML = repete(MESES_NO_ANO, (n) => lugarVago(n) + lugarPago(n));
anual.innerHTML =
  repete(MESES_NO_ANO - MESES_COBRADOS, (n) => lugarVago(MESES_COBRADOS + n)) +
  repete(MESES_COBRADOS, lugarPago);
const moedas = $$('.pilha__lugar--moeda', mensal);

const comSinal = (valor) => {
  if (!valor) return 'R$ 0';
  return `${valor > 0 ? '+' : '−'} ${reais(Math.abs(valor))}`;
};

let mesAtual = 0;

const mostraMeses = (mes) => {
  if (mes === mesAtual) return;
  mesAtual = mes;
  const pago = PRECO_MENSAL * mes;
  const ganho = PRECO_ANUAL - pago;
  controle.value = mes;
  controle.setAttribute('aria-valuetext', meses(mes));
  moedas.forEach((el, i) => el.classList.toggle('is-fora', i >= mes));
  legenda.textContent = `${reais(pago)} em ${meses(mes)}`;
  diferenca.textContent = comSinal(ganho);
  diferenca.style.color = ganho < 0 ? 'var(--laranja)' : '';
  mensagem.textContent = ganho
    ? `no anual. Você troca ${reais(pago)} em ${meses(mes)} por R$ 1.200 hoje.`
    : 'de diferença. Você recebe os mesmos R$ 1.200, só que hoje.';
};

let naMao = false;
controle.addEventListener('input', () => {
  naMao = true;
  mostraMeses(controle.valueAsNumber);
  tocaSom('moeda');
});

/* a rolagem vai do prejuízo ao ganho, até a pessoa mexer no controle */
registraSecao('anual', {
  fixa: { faixa: [75, 900], foco: ['#anual-dif', '#pilhas'], dura: 700 },
  folga: -10,

  quadro(progresso) {
    if (naMao || movimentoReduzido) return;
    mostraMeses(Math.round(mistura(12, 6, trecho(progresso, 0.12, 0.8))));
  },
});

mostraMeses(6);
