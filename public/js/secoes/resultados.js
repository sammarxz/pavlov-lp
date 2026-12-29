import { registraSecao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { desacelera, mistura, quica, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna, escreve, transforma } from '../utils/pintura.js';

const ALTURA_DA_QUEDA = 230;

const espelhoDobro = $('#espelho-2x');
const espelhoChurn = $('#espelho-churn');
const dobro = $('.espelho__numero', espelhoDobro);
const risco = $('#risco-40');
const seta = $('.churn__seta');
const churn = $('#churn-num');
const cadeiras = $$('.cadeira--volta');
const agora = $('#agora-1');

risco.style.strokeDasharray = 1;

/** A pessoa cai na cadeira, que estava vazia. */
const senta = (cadeira, t) => {
  const [vazia, pessoa] = cadeira.children;
  pessoa.style.opacity = t > 0 ? 1 : 0;
  vazia.style.opacity = t > 0.6 ? 0 : 1;
  transforma(pessoa, `translateY(${((1 - quica(t)) * -ALTURA_DA_QUEDA).toFixed(1)}px)`);
};

registraSecao('resultados', {
  fixa: { faixa: [262, 1010], foco: ['#espelho-2x', '#cadeiras'], dura: 1100 },

  quadro(progresso) {
    alterna(espelhoDobro, 'is-aceso', progresso > 0.02);
    alterna(espelhoChurn, 'is-aceso', progresso > 0.16);
    const pulso = movimentoReduzido ? 0 : 0.12 * Math.sin(Math.PI * trecho(progresso, 0.02, 0.16));
    transforma(dobro, `scale(${(1 + pulso).toFixed(3)})`);

    risco.style.strokeDashoffset = 1 - trecho(progresso, 0.2, 0.32);
    escreve(churn, `${Math.round(mistura(40, 10, desacelera(trecho(progresso, 0.28, 0.48))))}%`);
    churn.style.opacity = seta.style.opacity = progresso > 0.24 ? 1 : 0;

    cadeiras.forEach((cadeira, i) => {
      senta(cadeira, trecho(progresso, 0.5 + i * 0.12, 0.62 + i * 0.12));
    });
    agora.style.color = progresso > 0.84 ? 'var(--amarelo)' : '';
    agora.style.opacity = progresso > 0.5 ? 1 : 0.25;
  },
});
