import { tocaSom } from '../componentes/som.js';
import { registraSecao } from '../motor/secoes.js';
import { trilha } from '../tabuleiro/trilha.js';
import { $ } from '../utils/dom.js';
import { estoura, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

const zero = $('#zero-num');
const carteira = $('#carteira');

zero.style.transformOrigin = '30% 60%';

/** As moedas da trilha que passam pela seção também zeram. */
const apagaMoedas = (apaga) => {
  const { y, h } = secaoZero.caixa;
  for (const { el, s } of trilha.icones) {
    const altura = trilha.curva.em(s)[1];
    if (altura > y - 20 && altura < y + h) el.classList.toggle('is-apagado', apaga);
  }
};

const bate = () => {
  tocaSom('zero');
  $('#camera').animate(
    [{ translate: '0 0' }, { translate: '0 9px' }, { translate: '0 -6px' }, { translate: '0 0' }],
    280,
  );
};

let bateu = false;

const secaoZero = registraSecao('zero', {
  fixa: { faixa: [-10, 720], foco: ['.zero__pergunta', '#zero-num', '#carteira'], dura: 1200 },

  quadro(progresso) {
    const queda = trecho(progresso, 0.6, 0.7);
    zero.style.opacity = queda > 0 ? 1 : 0;
    transforma(
      zero,
      `scale(${mistura(3.2, 1, queda * queda).toFixed(3)}) rotate(${((1 - queda) * -14).toFixed(1)}deg)`,
    );
    const subida = trecho(progresso, 0.72, 0.9);
    carteira.style.opacity = subida > 0 ? 1 : 0;
    transforma(carteira, `translateY(${((1 - estoura(subida)) * 150).toFixed(1)}px)`);

    const chegou = progresso > 0.68;
    if (chegou === bateu) return;
    bateu = chegou;
    apagaMoedas(chegou);
    if (chegou && !movimentoReduzido) bate();
  },
});
