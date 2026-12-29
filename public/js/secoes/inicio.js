import { criaBadalo } from '../componentes/badalo.js';
import { soltaOnda } from '../componentes/ondas.js';
import { ligaSom, tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { estado } from '../motor/estado.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$, soltaFoco } from '../utils/dom.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna } from '../utils/pintura.js';

const FPS = 16;
const TOQUE = '0-21';
const BATIDAS = [
  { quadro: 6, forca: 1 },
  { quadro: 11, forca: 0.7 },
];
const ESPERA_DO_TITULO = 1100;
const ALCANCE_DO_OLHAR = 260;

const cena = $('.hero__cena');
const pupilas = $('.hero__pupilas');
const etiquetas = $$('.hero__etiqueta');
const toque = spriteDe('#cao-toca');

/* ---------- toque do sino: o desenho sai de cena e o sprite toca no mesmo lugar ---------- */
let toquePronto = false;
const carregaToque = async () => {
  toque.carrega();
  const imagem = new Image();
  imagem.src = toque.endereco;
  await imagem.decode();
  toquePronto = true;
};
carregaToque().catch(() => {});

const badala = criaBadalo(BATIDAS, FPS, (forca) => {
  soltaOnda(forca);
  tocaSom('sino', forca);
});

const tocaSino = () => {
  if (movimentoReduzido) return;
  if (toquePronto) {
    pupilas.style.transform = '';
    cena.classList.add('is-tocando');
    toque.toca(TOQUE, FPS, { volta: 0, aoFim: () => cena.classList.remove('is-tocando') });
  }
  badala();
};

$('#mascote').addEventListener('click', (evento) => {
  ligaSom();
  tocaSino();
  /* sem animação, o sino toca na hora */
  if (movimentoReduzido) tocaSom('sino');
  soltaFoco(evento);
});

/* primeira batida: logo depois que o título assenta */
addEventListener('load', () =>
  setTimeout(() => {
    if (estado.rolagem < 200 && !document.hidden) tocaSino();
  }, ESPERA_DO_TITULO),
);

/* ---------- a rolagem revela as etiquetas e bate o sino mais uma vez ---------- */
let passouDoSino = false;

const secaoInicio = registraSecao('inicio', {
  fixa: { faixa: [0, 860], foco: ['#hero-t'], dura: 800, noTopo: true },

  quadro(progresso) {
    etiquetas.forEach((etiqueta, i) => {
      alterna(etiqueta, 'is-visivel', movimentoReduzido || progresso > 0.14 + i * 0.26);
    });
    const passou = progresso > 0.8;
    if (passou && !passouDoSino) tocaSino();
    passouDoSino = passou;
  },
});

/* ---------- o cachorro acompanha o cursor com os olhos ---------- */
const olha = ({ clientX, clientY }) => {
  if (!secaoInicio.visivel || cena.classList.contains('is-tocando')) return;
  const { left, top, width, height } = pupilas.getBoundingClientRect();
  const dx = clientX - left - width / 2;
  const dy = clientY - top - height / 2;
  const distancia = Math.hypot(dx, dy) || 1;
  const forca = Math.min(1, distancia / ALCANCE_DO_OLHAR) / distancia;
  pupilas.style.transform = `translate(${(dx * 7 * forca).toFixed(1)}px,${(dy * 6 * forca).toFixed(1)}px)`;
};

if (!movimentoReduzido && matchMedia('(pointer: fine)').matches) {
  addEventListener('pointermove', olha, { passive: true });
}
