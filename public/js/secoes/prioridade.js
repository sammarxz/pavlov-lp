import { ligaSom, tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { ajustaProjetos, comparaOrdens, projetos } from '../modelos/prioridade.js';
import { estado } from '../motor/estado.js';
import { posicao } from '../motor/medida.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$, repete } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { reais, semanas } from '../utils/formato.js';
import { estoura, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna, escreve, transforma } from '../utils/pintura.js';

/* O duelo: o cachorro anda uma casa da régua por semana de trabalho, come no pote que rende mais e
   atravessa até o outro. `a` é o onboarding, à esquerda; `b`, pagamentos, à direita. */
const LADO = { a: -1, b: 1 };
const LARGURA_DO_TIME = 126;
const ORIGEM_DO_CAO = 515;
const VELOCIDADE = 210;
const PASSADA = 114;
const SENTADO = 34;
const AZUL_ESCURO = '#1769a8';

const duelo = $('#duelo');
const cao = $('#cao-fome');
const comendo = spriteDe('[data-sprite="cao-fome"]');
const andando = spriteDe('[data-sprite="cao-anda"]');
const potes = { a: $('.pote--a'), b: $('.pote--b') };
const regua = $('#regua');
const resposta = $('#resposta');
const apoio = $('#resposta-sub');
const seta = $('#seta-resposta');
const ponta = $('#seta-ponta');
const troca = $('#troca-cenario');

seta.style.strokeDasharray = 1;
resposta.style.transformOrigin = '0 50%';
comendo.fixa(SENTADO);

/* ---------- régua: uma casa por semana, com o time no meio ---------- */
let medidas = { casa: 0, centro: 0 };
let resultado = comparaOrdens();

const desenhaRegua = () => {
  const { a, b } = projetos;
  const total = a.semanas + b.semanas;
  const [largura, maxima, reservada] = estado.estreito ? [692, 24, 250] : [941, 33, 360];
  const casa = Math.min(maxima, reservada / total);
  const prazoA = (largura - total * casa - LARGURA_DO_TIME) * 0.52;
  medidas = { casa, centro: 4 + prazoA + a.semanas * casa + LARGURA_DO_TIME / 2 };

  const semana = (projeto, n, extra = '') =>
    `<div class="regua__casa regua__semana${extra}" data-projeto="${projeto}" data-semana="${n}" style="width: ${casa}px">${n}</div>`;
  regua.innerHTML = `
    <div class="regua__casa regua__prazo regua__prazo--a" style="flex: 0 0 ${prazoA}px">${semanas(a.semanas)}</div>
    ${repete(a.semanas, (i) => semana('a', a.semanas - i))}
    <div class="regua__casa regua__time">Seu time</div>
    ${repete(b.semanas, (i) => semana('b', i + 1, ' regua__semana--b'))}
    <div class="regua__casa regua__prazo regua__prazo--b">${semanas(b.semanas)}</div>`;
};

const RESPOSTA = { a: 'Onboarding primeiro.', b: 'Pagamentos primeiro.' };

const apoioFinal = () => `${reais(Math.abs(resultado.diferenca))} a mais em ${semanas(resultado.semanas)}`;

const atualiza = () => {
  resultado = comparaOrdens();
  desenhaRegua();
  $('#receita-A').textContent = reais(projetos.a.receita);
  $('#receita-B').textContent = reais(projetos.b.receita);
  resposta.textContent = resultado.diferenca ? RESPOSTA[resultado.primeiro] : 'Empate em receita.';
  escreve(apoio, apoioFinal());
  troca.textContent =
    projetos.b.semanas === 4
      ? 'E se recuperar pagamentos levar só 1 semana?'
      : 'E se recuperar pagamentos levar 4 semanas?';
  estado.redesenha = true;
};
em('monta', atualiza);
em('projetos', atualiza);

/* ---------- roteiro ---------- */
let inicio = null;
let recomeca = false;

troca.addEventListener('click', () => {
  recomeca = true;
  ajustaProjetos({ b: { semanas: projetos.b.semanas === 4 ? 1 : 4 } });
  tocaSom('clique');
});

$('.sineta').addEventListener('click', () => {
  ligaSom();
  tocaSom('mesa');
});

/** O duelo começa quando chega ao meio da tela, e não no meio de uma viagem do menu. */
const estaNaTela = () => {
  if (estado.viajando) return false;
  const { y, h } = posicao(duelo);
  const meio = (y + h / 2 - estado.camera) / estado.alturaVista;
  return meio > 0.18 && meio < 0.82;
};

/** Progresso da cena depois de `segundos`: cada trecho leva o tempo da caminhada. */
const progressoEm = (segundos, semanasDaIda, semanasDaVolta) => {
  const anda = (n) => Math.max(0.4, (n * medidas.casa) / VELOCIDADE);
  const trechos = [
    { ate: 0.08, dura: 0.35 },
    { ate: 0.3, dura: anda(semanasDaIda) },
    { ate: 0.46, dura: 1.6 },
    { ate: 0.58, dura: anda(semanasDaIda) },
    { ate: 0.94, dura: anda(semanasDaVolta) },
    { ate: 1, dura: 0.35 },
  ];
  let de = 0;
  let resta = segundos;
  for (const { ate, dura } of trechos) {
    if (resta < dura) return mistura(de, ate, resta / dura);
    resta -= dura;
    de = ate;
  }
  return 1;
};

/** Onde o cachorro está: { x, passos, vira, anda }. Os passos marcam o quadro da caminhada. */
const caminhada = (q, primeiro, segundo) => {
  const { casa } = medidas;
  const ida = projetos[primeiro].semanas * casa;
  if (q < 0.46) {
    const passos = trecho(q, 0.08, 0.3) * ida;
    const vira = q < 0.05 ? 1 : LADO[primeiro];
    return { x: LADO[primeiro] * passos, passos, vira, anda: q > 0.08 && q < 0.3 };
  }
  if (q < 0.58) {
    const passos = trecho(q, 0.46, 0.58) * ida;
    return { x: LADO[primeiro] * (ida - passos), passos, vira: -LADO[primeiro], anda: true };
  }
  const passos = trecho(q, 0.58, 0.94) * projetos[segundo].semanas * casa;
  return { x: LADO[segundo] * passos, passos, vira: LADO[segundo], anda: q < 0.94 };
};

const moveCao = (q, primeiro, segundo) => {
  const { x, passos, vira, anda } = caminhada(q, primeiro, segundo);
  const base = medidas.centro - ORIGEM_DO_CAO - (estado.estreito ? 80 : 108);
  const caminha = anda && !movimentoReduzido;
  transforma(cao, `translate(${(base + x).toFixed(1)}px,0) scaleX(${vira})`);
  alterna(cao, 'is-andando', caminha);
  if (caminha) andando.fixa(Math.floor((passos / PASSADA) * andando.quadros) % andando.quadros);
};

const marcaSemanas = (q, primeiro, segundo) => {
  const andadas = {
    [primeiro]: trecho(q, 0.08, 0.3) * projetos[primeiro].semanas,
    [segundo]: q > 0.58 ? trecho(q, 0.58, 0.94) * projetos[segundo].semanas : -1,
  };
  for (const casa of $$('.regua__semana', regua)) {
    const { projeto, semana } = casa.dataset;
    alterna(casa, 'is-andada', Math.floor(andadas[projeto] + 0.4) >= semana);
  }
};

/* sentado, ele lambe os beiços uma vez em cada pote e volta à mesma pose */
let potesVisitados = 0;
const comeNosPotes = (q, primeiro, segundo) => {
  let visitados = 0;
  if (q > 0.3) visitados = 1;
  if (q > 0.94) visitados = 2;
  if (visitados > potesVisitados && !movimentoReduzido) {
    const pote = potes[visitados === 2 ? segundo : primeiro];
    pote.classList.add('is-comendo');
    setTimeout(() => pote.classList.remove('is-comendo'), 600);
    tocaSom('moeda');
    if (visitados === 1) comendo.toca('0-9 22-34', 15, { volta: SENTADO });
    else comendo.toca('0-34', 14, { volta: SENTADO });
  }
  potesVisitados = visitados;
};

const mostraResposta = (q, primeiro) => {
  const pagamentosVence = primeiro === 'b';
  const entrada = trecho(q, 0.31, 0.42);
  transforma(
    resposta,
    `scale(${mistura(1.5, 1, estoura(entrada)).toFixed(3)}) rotate(${((1 - entrada) * -5).toFixed(2)}deg)`,
  );
  resposta.style.opacity = entrada;
  resposta.style.color = pagamentosVence ? '' : AZUL_ESCURO;
  seta.style.strokeDashoffset = 1 - trecho(q, 0.27, 0.36);
  ponta.style.opacity = q > 0.355 ? 1 : 0;
  seta.parentNode.style.opacity = pagamentosVence ? 1 : 0;

  const contagem = trecho(q, 0.36, 0.9);
  const ate = mistura(projetos[primeiro].semanas, resultado.semanas, trecho(q, 0.46, 0.9));
  const parcial = `${reais(Math.abs(resultado.diferenca) * contagem)} a mais em ${semanas(Math.max(1, Math.round(ate)))}`;
  escreve(apoio, contagem < 1 ? parcial : apoioFinal());
  apoio.style.opacity = entrada;
};

registraSecao('prioridade', {
  folga: 90,

  quadro(_, { t }) {
    if (recomeca || (inicio === null && estaNaTela())) inicio = t;
    recomeca = false;
    const { primeiro } = resultado;
    const segundo = primeiro === 'a' ? 'b' : 'a';
    let q = 0;
    if (movimentoReduzido) q = 1;
    else if (inicio !== null) {
      q = progressoEm((t - inicio) / 1000, projetos[primeiro].semanas, projetos[segundo].semanas);
      if (q < 1) estado.redesenha = true;
    }
    moveCao(q, primeiro, segundo);
    marcaSemanas(q, primeiro, segundo);
    comeNosPotes(q, primeiro, segundo);
    mostraResposta(q, primeiro);
  },
});
