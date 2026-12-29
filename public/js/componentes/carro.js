import { estado } from '../motor/estado.js';
import { secao } from '../motor/secoes.js';
import { trilha } from '../tabuleiro/trilha.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { limita, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* O carro entra pela esquerda, segue por cima da trilha e estaciona na faixa "Cliente Balcão".
   Medidas em unidades da seção. */
const SAIDA = -420;
const VAGA = 1080;
const DURACAO = 4200;
const EIXOS = [33.4, 109.4];
const ALTURA_DAS_RODAS = 112;
const RAIO_DA_RODA = 16.5;
const MEIA_TRILHA = 37;
/* Trecho da trilha que serve de estrada, em [x, y] */
const ESTRADA = [
  [262, 108],
  [1190, 168],
];
const GRAUS = 180 / Math.PI;

const carro = $('#carro');
const rodas = $$('.carrinho__roda', carro);

/** Altura da borda de cima das casas a cada 12 unidades: [x, y]. */
let perfil = [];
let partida = null;

em('monta', () => {
  perfil = [];
  if (estado.estreito) return;
  const topo = secao('oficina').caixa.y;
  const [de, ate] = ESTRADA.map(([x, y]) => trilha.curva.maisPerto(x, topo + y)[0]);
  for (let s = de; s <= ate; s += 12) {
    const [x, y] = trilha.curva.em(s);
    perfil.push([x, y - topo - MEIA_TRILHA]);
  }
});

const chaoEm = (x) => {
  const i = perfil.findIndex((ponto) => ponto[0] >= x);
  if (i < 0) return perfil.at(-1)[1];
  if (i === 0) return perfil[0][1];
  const [xa, ya] = perfil[i - 1];
  const [xb, yb] = perfil[i];
  return mistura(ya, yb, (x - xa) / (xb - xa || 1));
};

/** Anda uma vez a cada visita à seção. */
const avancoEm = (t, camera) => {
  if (movimentoReduzido) return 1;
  const altura = secao('oficina').caixa.y + 110 - camera;
  const vista = estado.alturaVista;
  if (altura < -160 || altura > vista + 160) partida = null;
  else if (partida === null && altura > vista * 0.1 && altura < vista * 0.8) partida = t;
  return partida === null ? 0 : limita((t - partida) / DURACAO);
};

export const dirige = (t, camera) => {
  if (!perfil.length) return;
  const u = avancoEm(t, camera);
  /* sai embalado e freia aos poucos */
  const x = mistura(SAIDA, VAGA, 1 - Math.pow(1 - u, 2.1));
  const [tras, frente] = EIXOS.map((eixo) => chaoEm(x + eixo));
  const inclinacao = Math.atan2(frente - tras, EIXOS[1] - EIXOS[0]) * GRAUS;
  /* balanço da suspensão na estrada e uma cabeceada na freada */
  const balanco = u > 0 && u < 1 ? Math.abs(Math.sin(x / 26)) * 2.6 * (1 - u) : 0;
  const cabeceada = Math.sin(Math.PI * trecho(u, 0.82, 1)) * 1.8;
  const y = (tras + frente) / 2 - ALTURA_DAS_RODAS - balanco;
  transforma(
    carro,
    `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(inclinacao + cabeceada).toFixed(2)}deg)`,
  );
  const giro = ((x - SAIDA) / RAIO_DA_RODA) * GRAUS;
  for (const roda of rodas) transforma(roda, `rotate(${giro.toFixed(0)}deg)`);
};
