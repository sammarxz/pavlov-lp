import { churnRestante, premissas } from '../modelos/receita.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { limita } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { spriteDe } from './sprite.js';

/* Balde furado: a água que entra é a receita nova; a que vaza, o churn. */
const LARGURA = 551;
const ALTURA = 642;
const GRAVIDADE = 560;

/* Reduções do churn, em %, que colocam cada curativo e secam cada furo */
const CURATIVOS = [10, 45, 70];
const SECA_FURO_ESQUERDO = 70;
const SECA_FURO_DIREITO = 45;
/* Churn restante, em %, até onde vai cada cara do balde */
const CARAS = [1.2, 3, 5, Infinity];

/* De onde as gotas saem: ponto, espalhamento, impulso para cima, raio e chão */
const FURO_ESQUERDO = { x: 88, y: 560, espalha: 150, sobe: [40, 190], raio: [3, 4], chao: 600 };
const FURO_DIREITO = { x: 371, y: 566, espalha: 100, sobe: [30, 120], raio: [2, 3], chao: 590 };
const TORNEIRA = { x: 276, y: 222, espalha: 170, sobe: [50, 150], raio: [3, 4], chao: 240 };

const rosto = spriteDe('#balde-rosto');
const fioEsquerdo = $('#fio-e');
const fioDireito = $('#fio-d');
const curativos = $$('.balde__curativo');
const tela = $('#gotas');
const ctx = tela.getContext('2d');
tela.width = LARGURA;
tela.height = ALTURA;

export const atualizaBalde = () => {
  const { churn, reducao } = premissas;
  const vazamento = churnRestante();
  rosto.fixa(CARAS.findIndex((limite) => vazamento <= limite));
  fioEsquerdo.classList.toggle('is-seco', reducao >= SECA_FURO_ESQUERDO || !churn);
  fioDireito.classList.toggle('is-seco', reducao >= SECA_FURO_DIREITO || !churn);
  fioEsquerdo.style.transform = `scale(${limita(0.72 + vazamento * 0.12, 0.72, 1.25).toFixed(2)},1)`;
  curativos.forEach((curativo, i) => curativo.classList.toggle('is-fora', reducao < CURATIVOS[i]));
};
em('receita', atualizaBalde);

/* ---------- gotas ---------- */
let gotas = [];
let sobra = 0;

const sorteia = ([minimo, faixa]) => minimo + Math.random() * faixa;

const pinga = ({ x, y, espalha, sobe, raio, chao }) => {
  gotas.push({
    x,
    y,
    vx: (Math.random() - 0.5) * espalha,
    vy: -sorteia(sobe),
    raio: sorteia(raio),
    chao,
  });
};

const vaza = (dt) => {
  sobra += dt * limita(churnRestante() * 5, 0, 40);
  for (; sobra > 1; sobra--) {
    const [furo, seca] =
      Math.random() < 0.7 ? [FURO_ESQUERDO, SECA_FURO_ESQUERDO] : [FURO_DIREITO, SECA_FURO_DIREITO];
    if (premissas.reducao < seca) pinga(furo);
  }
};

const enche = (dt) => {
  const ganho = premissas.conversaoNova / premissas.conversaoAtual;
  if (ganho > 1 && Math.random() < dt * ganho * 6) pinga(TORNEIRA);
};

const desenhaGota = ({ x, y, vx, vy, raio }) => {
  ctx.beginPath();
  ctx.ellipse(x, y, raio * 1.5, raio, Math.atan2(vy, vx), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
};

export const animaGotas = (dt) => {
  if (movimentoReduzido) return;
  vaza(dt);
  enche(dt);
  ctx.clearRect(0, 0, LARGURA, ALTURA);
  ctx.fillStyle = '#3eaaf2';
  ctx.strokeStyle = '#07111d';
  ctx.lineWidth = 2;
  for (const gota of gotas) {
    gota.vy += GRAVIDADE * dt;
    gota.x += gota.vx * dt;
    gota.y += gota.vy * dt;
    desenhaGota(gota);
  }
  gotas = gotas.filter((gota) => gota.y < gota.chao);
};
