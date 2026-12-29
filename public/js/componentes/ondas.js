import { CENTRO, RAIOS } from '../dados/aneis.js';
import { estado } from '../motor/estado.js';
import { $ } from '../utils/dom.js';
import { desacelera, limita, mistura } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';

/* Ondas do sino. Os anéis do fundo da abertura são a própria onda: a cada batida eles andam para fora,
   novos nascem no centro e uma crista passa por todos. Durante a onda quem desenha é um canvas;
   em repouso, volta o SVG original. */
const LARGURA = 1440;
const ALTURA = 1021;
const SOBRA_ESTREITA = 560;
const DIRECOES = RAIOS[0].length;
const NASCENDO = 4;
const TINTA = '24,22,18';

/* Crista: velocidade, largura e duração */
const VELOCIDADE = 560;
const CRISTA = 62;
const VIDA = 2.7;
/** Tempo que os anéis levam para andar e parar, em segundos */
const DESLIZE = 2.9;

const raioMedio = RAIOS.map((anel) => anel.reduce((a, b) => a + b) / anel.length);
const direcoes = Array.from({ length: DIRECOES }, (_, i) => {
  const angulo = -Math.PI + (2 * Math.PI * (i + 0.5)) / DIRECOES;
  return [Math.cos(angulo), Math.sin(angulo)];
});

const svg = $('.hero__aneis');
const tela = document.createElement('canvas');
const ctx = tela.getContext('2d');
tela.className = 'hero__ondas';
svg.after(tela);

let tracos = null;
let topo = 0;
let batidas = [];
let fase = { de: 0, ate: 0, inicio: 0 };
let vivo = false;

const degrade = (x, y, raio, solido) => {
  const cor = ctx.createRadialGradient(x, y, 0, x, y, raio);
  cor.addColorStop(solido, `rgba(${TINTA},1)`);
  cor.addColorStop(1, `rgba(${TINTA},0)`);
  return cor;
};

const preparaTela = () => {
  topo = estado.estreito ? -SOBRA_ESTREITA : 0;
  const altura = ALTURA - topo;
  tela.style.top = `${(topo / ALTURA) * 100}%`;
  tela.style.height = `${(altura / ALTURA) * 100}%`;
  const escala = (svg.getBoundingClientRect().width / LARGURA) * Math.min(devicePixelRatio, 1.5);
  tela.width = Math.round(LARGURA * escala);
  tela.height = Math.round(altura * escala);
  ctx.setTransform(escala, 0, 0, escala, 0, -topo * escala);
  ctx.lineJoin = 'round';
  tracos = { anel: degrade(749, 770, 760, 0.35), crista: degrade(862, 632, 1180, 0.2) };
};

/** Quanto encolhe um anel que ainda está nascendo: posições negativas ficam dentro do primeiro. */
const nascimento = (posicao) => Math.max(0, 1 + posicao / 3.75);

/** Raio do contorno em qualquer posição entre dois anéis. */
const raioEm = (posicao, direcao) => {
  if (posicao <= 0) return RAIOS[0][direcao] * nascimento(posicao);
  const i = Math.min(RAIOS.length - 2, Math.floor(posicao));
  return mistura(RAIOS[i][direcao], RAIOS[i + 1][direcao], posicao - i);
};

/** Distância até a crista de uma batida, em larguras de crista. */
const ateCrista = (raio, batida, t) => (raio - (t - batida.t) * VELOCIDADE) / CRISTA;

const empurrao = (raio, batida, t) => {
  const q = ateCrista(raio, batida, t);
  return batida.forca * batida.energia * 17 * Math.sin(q * 2.1) * Math.exp(-q * q);
};

const contorno = (posicao, t) => {
  const pontos = direcoes.map(([cos, sen], j) => {
    const raio = batidas.reduce((r, batida) => r + empurrao(r, batida, t), raioEm(posicao, j));
    return [CENTRO.x + raio * cos, CENTRO.y + raio * sen];
  });
  const caminho = new Path2D();
  const meio = ([xa, ya], [xb, yb]) => [(xa + xb) / 2, (ya + yb) / 2];
  caminho.moveTo(...meio(pontos.at(-1), pontos[0]));
  pontos.forEach((ponto, j) => {
    caminho.quadraticCurveTo(...ponto, ...meio(ponto, pontos[(j + 1) % DIRECOES]));
  });
  caminho.closePath();
  return caminho;
};

/** Os anéis de fora somem e os de dentro surgem aos poucos. */
const opacidadeDoAnel = (posicao, surgimento) => {
  if (posicao > RAIOS.length - 1) return 0.1 * (RAIOS.length - posicao);
  if (posicao >= 0) return 0.1;
  const visivel = posicao < -1 ? surgimento : Math.max(surgimento, 1 + posicao);
  return 0.1 * limita(visivel) * Math.min(1, raioEm(posicao, 0) / 60);
};

const forcaDaCrista = (posicao, t) => {
  const medio =
    posicao < 0
      ? raioMedio[0] * nascimento(posicao)
      : raioMedio[limita(Math.round(posicao), 0, RAIOS.length - 1)];
  return batidas.reduce((total, batida) => {
    const q = ateCrista(medio, batida, t);
    return total + batida.forca * batida.energia * Math.exp(-q * q);
  }, 0);
};

const risca = (caminho, cor, opacidade, espessura) => {
  ctx.globalAlpha = opacidade;
  ctx.strokeStyle = cor;
  ctx.lineWidth = espessura;
  ctx.stroke(caminho);
};

const avancoDaFase = (t) => Math.min(1, (t - fase.inicio) / DESLIZE);
const faseEm = (t) => mistura(fase.de, fase.ate, desacelera(avancoDaFase(t)));

const mostraCanvas = (visivel) => {
  vivo = visivel;
  svg.style.visibility = visivel ? 'hidden' : '';
  tela.style.visibility = visivel ? '' : 'hidden';
};

const desenha = (ms) => {
  const t = ms / 1000;
  const avanco = avancoDaFase(t);
  batidas = batidas.filter((batida) => t - batida.t < VIDA);
  if (avanco >= 1 && !batidas.length) {
    mostraCanvas(false);
    return;
  }
  for (const batida of batidas) {
    const idade = t - batida.t;
    batida.energia = Math.min(1, idade / 0.12) * Math.pow(1 - idade / VIDA, 1.4);
  }
  const surgimento = avanco < 1 ? Math.sin(Math.PI * Math.min(1, avanco * 1.05 + 0.02)) : 0;
  const deslocamento = faseEm(t) % 1;
  ctx.clearRect(0, topo, LARGURA, ALTURA - topo);
  for (let i = -NASCENDO; i < RAIOS.length; i++) {
    const posicao = i + deslocamento;
    if (raioEm(posicao, 0) < 2) continue;
    const caminho = contorno(posicao, t);
    risca(caminho, tracos.anel, opacidadeDoAnel(posicao, surgimento), 2.43);
    const crista = forcaDaCrista(posicao, t);
    if (crista > 0.015) risca(caminho, tracos.crista, Math.min(0.62, crista * 0.62), 2.4 + crista * 4.6);
  }
  requestAnimationFrame(desenha);
};

/** Uma batida do sino, com força de 0 a 1. */
export const soltaOnda = (forca) => {
  if (movimentoReduzido) return;
  const t = performance.now() / 1000;
  const de = vivo ? faseEm(t) : 0;
  fase = { de, ate: Math.ceil(de + 1.2 + forca * 1.6), inicio: t };
  batidas.push({ t, forca, energia: 0 });
  if (vivo) return;
  preparaTela();
  mostraCanvas(true);
  requestAnimationFrame(desenha);
};
