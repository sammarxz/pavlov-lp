import { spriteDe } from '../componentes/sprite.js';
import { estado } from '../motor/estado.js';
import { posicao } from '../motor/medida.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { desacelera, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna, transforma } from '../utils/pintura.js';

/* Os primeiros 90 dias: uma planta cresce por etapa. */
const jardim = $('#jardim');
const etapas = $$('.passo');

/* data-repouso é o último quadro de cada planta: broto, copa cheia e copa com moedas */
const plantas = $$('.jardim__planta').map((el, i) => ({
  el,
  sprite: spriteDe(el),
  crescida: Number(el.dataset.repouso),
  etapa: etapas[i],
}));

/* na tela estreita, a grama começa no pé do jardim, que muda de altura com o texto */
const secaoDias = registraSecao('dias', {
  fixa: { faixa: [540, 1300], foco: ['#jardim'], dura: 1400 },
  folga: 120,

  quadro(progresso) {
    plantas.forEach(({ el, sprite, crescida, etapa }, i) => {
      const cresceu = trecho(progresso, 0.02 + i * 0.28, 0.3 + i * 0.28);
      alterna(etapa, 'is-visivel', cresceu > 0.3);
      el.style.opacity = movimentoReduzido || progresso > 0.01 ? 1 : 0;
      if (movimentoReduzido) return;

      sprite.fixa(cresceu * (crescida + 0.99));
      const estica = Math.sin(Math.PI * trecho(cresceu, 0.8, 1));
      transforma(el, `scale(${(1 - 0.03 * estica).toFixed(3)},${(1 + 0.05 * estica).toFixed(3)})`);
      etapa.style.translate = `0 ${((1 - desacelera(cresceu)) * 30).toFixed(1)}px`;
      etapa.style.opacity = mistura(0.35, 1, cresceu);
    });
  },
});

em('mede', () => {
  if (!estado.estreito) return;
  const { y, h } = posicao(jardim);
  const chao = y - posicao(secaoDias.el).y + h * 0.985;
  $('.terra').style.setProperty('--ty', `${chao.toFixed(0)}px`);
});
