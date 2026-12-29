import { chegadaEm, fixaDe, rolagemPara, saidaDe } from '../motor/camera.js';
import { estado } from '../motor/estado.js';
import { secao } from '../motor/secoes.js';
import { limita, mistura } from '../utils/matematica.js';
import { trilha } from './trilha.js';

/* Rota do peão: em que rolagem ele está em cada ponto da trilha, sem nunca sair da tela.
   Guarda uma rolagem a cada PASSO da trilha. */
const PASSO = 24;
let rota = [];

/** Rolagem em que o peão deixa a casa de início. */
export const inicioDaRota = () => rota[0];

/** Primeiro ponto em que a corda, saindo de `i0`, precisa dobrar: [índice, valor]. */
const proximaDobra = (i0, v0, minimos, maximos) => {
  let piso = -Infinity;
  let teto = Infinity;
  let iPiso = i0 + 1;
  let iTeto = i0 + 1;
  for (let i = i0 + 1; i < minimos.length; i++) {
    const inclinacaoMinima = (minimos[i] - v0) / (i - i0);
    const inclinacaoMaxima = (maximos[i] - v0) / (i - i0);
    if (inclinacaoMinima > teto) return [iTeto, maximos[iTeto]];
    if (inclinacaoMaxima < piso) return [iPiso, minimos[iPiso]];
    if (inclinacaoMinima >= piso) [piso, iPiso] = [inclinacaoMinima, i];
    if (inclinacaoMaxima <= teto) [teto, iTeto] = [inclinacaoMaxima, i];
  }
  return [minimos.length - 1, minimos.at(-1)];
};

/** Corda esticada entre os limites: o caminho mais reto que respeita os dois. */
const esticaCorda = (minimos, maximos) => {
  const corda = [minimos[0]];
  let i0 = 0;
  while (i0 < minimos.length - 1) {
    const v0 = corda[i0];
    const [i1, v1] = proximaDobra(i0, v0, minimos, maximos);
    for (let i = i0 + 1; i <= i1; i++) corda.push(mistura(v0, v1, (i - i0) / (i1 - i0)));
    i0 = i1;
  }
  return corda;
};

/** Garante que os limites só cresçam e que o mínimo nunca passe do máximo. */
const acertaLimites = (minimos, maximos) => {
  const n = minimos.length;
  for (let i = 1; i < n; i++) minimos[i] = Math.max(minimos[i], minimos[i - 1]);
  for (let i = n - 2; i >= 0; i--) maximos[i] = Math.min(maximos[i], maximos[i + 1]);
  for (let i = 1; i < n; i++) {
    if (minimos[i] > maximos[i]) minimos[i] = maximos[i] = (minimos[i] + maximos[i]) / 2;
  }
  for (let i = 1; i < n; i++) minimos[i] = Math.max(minimos[i], minimos[i - 1]);
  for (let i = 0; i < n; i++) maximos[i] = Math.max(maximos[i], minimos[i]);
};

export const montaRota = () => {
  const { alturaVista, estreito } = estado;
  const { curva } = trilha;
  const alturaEm = (s) => curva.em(s)[1];

  /* o peão espera na casa de início até a trilha entrar na tela */
  const partida = Math.max(
    (fixaDe('inicio')?.ate ?? 0) + 100,
    chegadaEm(alturaEm(0) - alturaVista * (estreito ? 0.5 : 0.56)),
  );
  const chegada = rolagemPara(secao('diagnostico').caixa.y + (estreito ? 0 : 60)) + (estreito ? 40 : 60);

  const n = Math.ceil(curva.comprimento / PASSO);
  const alturas = Array.from({ length: n + 1 }, (_, i) => alturaEm(i * PASSO));
  /* mais cedo, ele sairia por baixo da tela; mais tarde, por cima */
  const minimos = alturas.map((y) => chegadaEm(y - alturaVista * (estreito ? 0.84 : 0.87)));
  const maximos = alturas.map((y) => saidaDe(y - alturaVista * (estreito ? 0.2 : 0.17)));
  minimos[0] = maximos[0] = partida;
  minimos[n] = maximos[n] = Math.max(chegada, partida + 10);
  acertaLimites(minimos, maximos);
  rota = esticaCorda(minimos, maximos);
};

/** Distância da trilha em que o peão está numa rolagem. */
export const trilhaNaRolagem = (rolagem) => {
  let i = 0;
  let j = rota.length - 1;
  if (rolagem <= rota[0]) return 0;
  if (rolagem >= rota[j]) return trilha.curva.comprimento;
  while (j - i > 1) {
    const meio = (i + j) >> 1;
    if (rota[meio] <= rolagem) i = meio;
    else j = meio;
  }
  const s = (i + (rolagem - rota[i]) / (rota[j] - rota[i] || 1)) * PASSO;
  return Math.min(trilha.curva.comprimento, s);
};

/** Rolagem em que o peão está numa distância da trilha. */
export const rolagemNaTrilha = (s) => {
  const passo = limita(s / PASSO, 0, rota.length - 1);
  const i = Math.floor(passo);
  return mistura(rota[i], rota[Math.min(i + 1, rota.length - 1)], passo - i);
};
