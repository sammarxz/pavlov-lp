import { $ } from '../utils/dom.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { moeda } from './moeda.js';

/* Moedas e confete que voam por cima da página */
const CORES = ['#ff481f', '#ffba12', '#3eaaf2', '#ff83b6', '#faf7f2'];

const camada = $('#voo');

/** Solta um elemento na camada de voo e o recolhe no fim da animação. */
export const voa = (el, quadros, opcoes) => {
  camada.append(el);
  el.animate(quadros, opcoes).onfinish = () => el.remove();
};

const emLeque = (el, { x, y, angulo, distancia, alcance, queda, auge, giros, duracao, escala = '' }) => {
  const dx = Math.cos(angulo) * distancia;
  const dy = Math.sin(angulo) * distancia;
  voa(
    el,
    [
      { transform: `translate(${x}px,${y}px)${escala}` },
      {
        transform: `translate(${x + dx}px,${y + dy}px) rotate(${giros[0]}deg)`,
        offset: auge,
        easing: 'ease-in',
      },
      { transform: `translate(${x + dx * alcance}px,${innerHeight + queda}px) rotate(${giros[1]}deg)` },
    ],
    { duration: duracao, easing: 'ease-out' },
  );
};

export const choveMoedas = (alvo, quantidade) => {
  if (movimentoReduzido) return;
  const { left, top, width, height } = alvo.getBoundingClientRect();
  for (let i = 0; i < quantidade; i++) {
    const el = document.createElement('span');
    el.style.width = '30px';
    el.innerHTML = moeda();
    emLeque(el, {
      x: left + width / 2,
      y: top + height * 0.4,
      angulo: Math.random() * Math.PI - Math.PI,
      distancia: 90 + Math.random() * 130,
      alcance: 1.5,
      queda: 50,
      auge: 0.4,
      giros: [200, 520],
      duracao: 1000 + Math.random() * 500,
      escala: ' scale(.4)',
    });
  }
};

export const soltaConfete = (alvo) => {
  if (movimentoReduzido) return;
  const { left, top, width, height } = alvo.getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    const el = document.createElement('i');
    Object.assign(el.style, {
      width: `${10 + Math.random() * 10}px`,
      height: `${8 + Math.random() * 12}px`,
      background: CORES[i % CORES.length],
      borderRadius: i % 3 ? '2px' : '50px',
    });
    emLeque(el, {
      x: left + width / 2,
      y: top + height * 0.3,
      angulo: -Math.PI * Math.random(),
      distancia: 120 + Math.random() * 340,
      alcance: 1.3,
      queda: 60,
      auge: 0.35,
      giros: [Math.random() * 600, Math.random() * 1400],
      duracao: 1700 + Math.random() * 1300,
    });
  }
};
