import { criaBadalo } from '../componentes/badalo.js';
import { ligaSom, tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { estado } from '../motor/estado.js';
import { $, reanima, soltaFoco } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { movimentoReduzido } from '../utils/movimento.js';

/* O sino do rodapé acorda o cachorro. */
const FPS = 16;
const BATIDAS = [
  { quadro: 3, forca: 1 },
  { quadro: 12, forca: 0.6 },
  { quadro: 19, forca: 0.35 },
];
const SEM_ANIMACAO = [{ quadro: 0, forca: 1 }];
const BALANCO = [0, 9, -8, 6, -4, 2, -1, 0].map((graus) => ({ transform: `rotate(${graus}deg)` }));

const sino = spriteDe('#sino-grande');
const cao = spriteDe('#cao-dorme');

const badala = criaBadalo(movimentoReduzido ? SEM_ANIMACAO : BATIDAS, FPS, (forca) => tocaSom('sino', forca));

const acordaCao = () => {
  reanima(cao.el, 'is-acordado');
  cao.toca('5-29 12-29 9-4', 14);
};

const tocaSino = () => {
  sino.toca('2-24 0', FPS, { volta: 0 });
  if (!movimentoReduzido) sino.el.animate(BALANCO, { duration: 1900, easing: 'ease-out' });
  badala();
  setTimeout(acordaCao, 180);
  setTimeout(() => tocaSom('latido'), 420);
};

$('#sino-alvo').addEventListener('click', (evento) => {
  ligaSom();
  tocaSino();
  soltaFoco(evento);
});

/* toca também quando a página chega ao fim, sem ligar o som de quem está sem */
let chegou = false;
em('quadro', () => {
  const falta = (estado.fim - estado.rolagem) / estado.alturaVista;
  if (falta < 0.06 && !chegou) {
    chegou = true;
    tocaSino();
  }
  if (falta > 0.2) chegou = false;
});
