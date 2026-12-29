import { $ } from '../utils/dom.js';

const mundo = $('#mundo');
let razao = 1;

/** Aplica o zoom do mundo e descobre a escala real, que o navegador arredonda. */
export const ajustaMundo = (largura, escala) => {
  mundo.style.width = `${largura}px`;
  mundo.style.zoom = escala;
  razao = mundo.getBoundingClientRect().width / largura || 1;
};

/** Caixa do elemento em unidades do mundo. */
export const posicao = (el) => {
  const a = el.getBoundingClientRect();
  const b = mundo.getBoundingClientRect();
  return {
    x: (a.left - b.left) / razao,
    y: (a.top - b.top) / razao,
    w: a.width / razao,
    h: a.height / razao,
  };
};

export const alturaDoMundo = () => mundo.getBoundingClientRect().height / razao;

/** Mede com tudo no lugar, sem as transformações das animações. */
export const medeParado = (medicao) => {
  mundo.classList.add('is-medindo');
  const resultado = medicao();
  mundo.classList.remove('is-medindo');
  return resultado;
};
