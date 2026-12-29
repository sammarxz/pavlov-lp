import { registraSecao } from '../motor/secoes.js';
import { $, $$, repete } from '../utils/dom.js';
import { mistura, suaviza, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna } from '../utils/pintura.js';

/* Antes e depois: a rolagem corre a divisória até a pessoa pegar nela. */
const DIAS = 35;

const comparador = $('#comparador');
const corte = $('#corte');
const agenda = $('#agenda');

agenda.innerHTML = repete(DIAS, () => '<i class="agenda__dia"></i>');
const dias = $$('.agenda__dia', agenda);
/* os dias enchem espalhados, não em fila */
const ordem = dias.map((_, i) => (i * 17 + 5) % DIAS);

/** corte: quanto da tela ainda mostra o antes, em %. */
const mostraCorte = (porcento) => {
  comparador.style.setProperty('--corte', `${porcento}%`);
  const cheios = (1 - porcento / 100) * 46 - 6;
  dias.forEach((dia, i) => alterna(dia, 'is-cheio', ordem[i] < cheios));
};

let naMao = false;
corte.addEventListener('input', () => {
  naMao = true;
  mostraCorte(corte.valueAsNumber);
});

registraSecao('whats', {
  fixa: { faixa: [292, 1135], foco: ['#comparador'], dura: 700, peloFundo: true },
  folga: 60,

  quadro(progresso) {
    if (naMao) return;
    const porcento = mistura(88, 16, suaviza(trecho(progresso, 0.1, 0.9)));
    corte.value = porcento;
    mostraCorte(porcento);
  },
});

if (movimentoReduzido) mostraCorte(50);
