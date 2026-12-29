import { avancaCasas } from '../motor/navegacao.js';
import { $ } from '../utils/dom.js';
import { casas } from '../utils/formato.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { tocaSom } from './som.js';

/* Dado do início da trilha: sorteia de 1 a 6 e o peão anda esse número de casas. */
const dado = $('#dado');
const face = $('.dado__face', dado);
const aviso = $('#aviso');

/* Lugar de cada ponto na grade da face:  a b c / d e f / g h i */
const FACES = ['e', 'ai', 'aei', 'acgi', 'acegi', 'acdfgi'];

const sorteia = () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % FACES.length);

const mostraFace = (n) => {
  face.innerHTML = [...FACES[n - 1]]
    .map((lugar) => `<i class="dado__ponto" style="grid-area: ${lugar}"></i>`)
    .join('');
};

const gira = async () => {
  const troca = setInterval(() => mostraFace(sorteia()), 90);
  await face.animate(
    [
      { transform: 'none' },
      { transform: 'translateY(-26px) rotate(220deg) scale(1.12)', offset: 0.45 },
      { transform: 'rotate(360deg)' },
    ],
    { duration: 820, easing: 'cubic-bezier(.3,.6,.3,1)' },
  ).finished;
  clearInterval(troca);
};

const pausa = (ms) => new Promise((passou) => setTimeout(passou, ms));

const joga = async () => {
  const n = sorteia();
  tocaSom('dado');
  if (!movimentoReduzido) await gira();
  mostraFace(n);
  aviso.textContent = `Saiu ${n}. O peão anda ${casas(n)}.`;
  tocaSom('mesa');
  if (!movimentoReduzido) await pausa(260);
  await avancaCasas(n);
};

let rolando = false;
dado.addEventListener('click', async () => {
  if (rolando) return;
  rolando = true;
  await joga();
  rolando = false;
});
