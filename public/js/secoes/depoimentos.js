import { estado } from '../motor/estado.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { limita, mistura, suaviza, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* Varal: a rolagem puxa o fio de lado e as roupas balançam com o vento da velocidade. */
const LARGURA_DO_FIO = 3120;

const fio = $('.varal__fio');
const pecas = $$('.varal__peca');
let vento = 0;

registraSecao('depoimentos', {
  fixa: { faixa: [60, 860], foco: ['#depoimentos h2', '#varal'], dura: 2000 },
  viva: true,
  semTrilha: true,

  quadro(progresso, { t, dt }) {
    if (movimentoReduzido) return;
    const curso = LARGURA_DO_FIO - (estado.estreito ? 538 : 1440);
    const avanco = trecho(progresso, 0.06, 0.96);
    transforma(fio, `translateX(${(-curso * mistura(avanco, suaviza(avanco), 0.5)).toFixed(1)}px)`);

    vento = mistura(vento, limita(-estado.velocidade / 170, -9, 9), 1 - Math.exp(-dt * 4));
    pecas.forEach((peca, i) => {
      const giro = vento * (1 + (i % 3) * 0.2) + Math.sin(t / 900 + i * 1.3) * 1.1;
      peca.style.setProperty('--vento', `${giro.toFixed(2)}deg`);
    });
  },
});
