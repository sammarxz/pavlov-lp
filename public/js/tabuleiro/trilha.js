import { estado } from '../motor/estado.js';
import { posicao } from '../motor/medida.js';
import { secoes } from '../motor/secoes.js';
import { Curva } from '../utils/curva.js';
import { $, $$, reanima } from '../utils/dom.js';
import { avisa } from '../utils/eventos.js';
import { tabuleiroEstreito } from './estreito.js';
import { tabuleiroLargo } from './largo.js';
import { desenhaPecas } from './pecas.js';

/* A trilha montada: a linha central, as peças em ordem e as paradas do peão.
   Todas as distâncias são contadas pela linha central, desde a casa de início. */
const LONGE_DA_LINHA = 30;
const ENTRE_PARADAS = 16;
const CASAS_DE_UM_SALTO = 6;

export const trilha = {
  curva: null,
  /** Onde o peão espera a primeira jogada */
  partida: 0,
  /** Distâncias em que o peão pousa, uma por casa */
  paradas: [],
  /** { ponto(t), de, ate }: o peão vai de uma parada à outra por cima, sem passar pelas do meio */
  atalho: null,
  casas: [],
  icones: [],
  faixas: [],
  placas: [],
};

const tabuleiro = $('#tabuleiro');
let casaAtual = -1;

const pecas = (classe) =>
  $$(`.${classe}`, tabuleiro)
    .map((el) => {
      const [x, y] = el.dataset.lugar.split(',').map(Number);
      const [s, afastamento] = trilha.curva.maisPerto(x, y);
      return { el, s, afastamento, visitada: false };
    })
    .sort((a, b) => a.s - b.s);

const paradaPerto = ([x, y]) => {
  const s = trilha.curva.maisPerto(x, y)[0];
  return trilha.paradas.reduce((perto, p) => (Math.abs(p - s) < Math.abs(perto - s) ? p : perto));
};

const montaAtalho = () => {
  const linha = $('#atalho');
  const { x, y } = posicao(linha.ownerSVGElement);
  const comprimento = linha.getTotalLength();
  const ponto = (t) => {
    const p = linha.getPointAtLength(t * comprimento);
    return [x + p.x, y + p.y];
  };
  return { ponto, de: paradaPerto(ponto(0)), ate: paradaPerto(ponto(1)) };
};

/** Uma parada por casa. O que não tem casa no meio, como uma faixa de texto, vira um passo só. */
const montaParadas = () => {
  const { casas, curva, partida } = trilha;
  trilha.paradas = [partida];
  for (const { s } of casas) if (s - trilha.paradas.at(-1) > ENTRE_PARADAS) trilha.paradas.push(s);
  /* a última fica debaixo do arco de chegada */
  if (curva.comprimento > trilha.paradas.at(-1) + 60) trilha.paradas.push(curva.comprimento);

  trilha.atalho = estado.estreito ? null : montaAtalho();
  const pulada = (s) => trilha.atalho !== null && s > trilha.atalho.de + 1 && s < trilha.atalho.ate - 1;
  trilha.paradas = trilha.paradas.filter((s) => !pulada(s));
  for (const casa of casas) casa.pulada = pulada(casa.s);
};

export const montaTrilha = () => {
  const { caminho, partida, blocos, medidas } = estado.estreito ? tabuleiroEstreito() : tabuleiroLargo();
  tabuleiro.innerHTML = desenhaPecas(blocos, estado.larguraMundo, medidas);
  trilha.curva = new Curva(caminho);
  trilha.partida = partida;
  trilha.casas = pecas('trilha__casa').filter((casa) => casa.afastamento < LONGE_DA_LINHA);
  trilha.icones = pecas('trilha__icone');
  trilha.faixas = pecas('trilha__faixa');
  trilha.placas = pecas('trilha__placa');
  casaAtual = -1;
  montaParadas();
};

/** Seção sem trilha que fica entre duas alturas. */
export const vazioEntre = (y0, y1) => {
  const vazia = secoes.find(({ semTrilha, caixa }) => {
    const meio = caixa.y + caixa.h / 2;
    return semTrilha && y0 < meio && y1 > meio;
  });
  return vazia?.caixa;
};

/* ---------- peças que acendem quando o peão passa ---------- */
const visita = (lista, passou, aoEntrar) => {
  for (const peca of lista) {
    const visitada = passou(peca);
    if (visitada === peca.visitada) continue;
    peca.visitada = visitada;
    aoEntrar(peca, visitada);
  }
};

const marca = ({ el }, visitada) => el.classList.toggle('is-visitada', visitada);

/** Acende tudo até a distância `s`; negativa, apaga a trilha inteira. */
export const acendeAte = (s) => {
  const { casas, icones, faixas, placas } = trilha;
  const atual = s < 0 ? -1 : casas.findLastIndex((casa) => casa.s <= s + 14 && !casa.pulada);
  if (atual === casaAtual) return;
  const avancou = atual > casaAtual;
  const saltou = Math.abs(atual - casaAtual) > CASAS_DE_UM_SALTO;
  casaAtual = atual;

  casas.forEach((casa, i) => {
    const especial = casa.el.classList.contains('trilha__casa--evento');
    casa.el.classList.toggle('is-visitada', i <= atual && !casa.pulada && !especial);
    casa.el.classList.toggle('is-atual', atual >= 0 && Math.abs(casa.s - casas[atual].s) < 12);
  });
  if (atual >= 0 && avancou && !saltou) {
    avisa(casas[atual].el.classList.contains('trilha__casa--evento') ? 'evento' : 'casa');
  }
  visita(
    icones,
    (icone) => icone.s <= s + 20,
    (icone, visitado) => {
      marca(icone, visitado);
      if (visitado && !saltou) avisa('icone');
    },
  );
  visita(faixas, (faixa) => faixa.s <= s, marca);
  visita(
    placas,
    (placa) => placa.s <= s + 10,
    (placa, visitada) => {
      if (!visitada || saltou) return;
      reanima(placa.el, 'is-pisada');
      avisa('placa');
    },
  );
};
