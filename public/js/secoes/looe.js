import { tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { registraSecao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { desacelera, estoura, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* A corrida: o saque sai atrás e ultrapassa o checkout. */
const LINHA_DE_CHEGADA = 0.8;

const arranca = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const CORREDORES = [
  {
    el: $('.pista__carrinho'),
    sai: -90,
    anda: desacelera,
    passada: 26,
    pulo: 18,
    giro: 4,
    quadro: (q) => Math.floor(desacelera(q) * 40) % 10,
  },
  {
    el: $('.pista__caixa'),
    sai: -760,
    anda: arranca,
    passada: 30,
    pulo: 30,
    giro: 5,
    quadro: (q) => Math.floor(q * 60) % 11,
  },
].map((corredor) => ({ ...corredor, sprite: spriteDe(corredor.el) }));

const lugares = [$('#lugar-1'), $('#lugar-2')];
for (const lugar of lugares) lugar.style.transformOrigin = '0 50%';

const corre = ({ el, sprite, sai, anda, passada, pulo, giro, quadro }, q) => {
  const correndo = q < 1 ? 1 : 0;
  const balanco = Math.sin(q * passada) * correndo;
  const x = mistura(sai, 0, anda(q));
  transforma(
    el,
    `translate(${x.toFixed(1)}px,${(-Math.abs(balanco) * pulo).toFixed(1)}px) rotate(${(balanco * giro).toFixed(1)}deg)`,
  );
  sprite.fixa(correndo ? quadro(q) : 0);
};

let cruzou = false;

registraSecao('looe', {
  fixa: { faixa: [290, 1185], foco: ['#pista', '#lugar-1'], dura: 1100, peloFundo: true },
  folga: 60,

  quadro(progresso) {
    const q = trecho(progresso, 0.04, LINHA_DE_CHEGADA);
    for (const corredor of CORREDORES) corre(corredor, q);

    lugares.forEach((lugar, i) => {
      const entrada = trecho(progresso, 0.78 + i * 0.08, 0.88 + i * 0.08);
      transforma(lugar, `scale(${mistura(1.9, 1, estoura(entrada)).toFixed(3)})`);
      lugar.style.opacity = entrada;
    });

    const chegou = progresso > LINHA_DE_CHEGADA;
    if (chegou && !cruzou && !movimentoReduzido) tocaSom('vitoria');
    cruzou = chegou;
  },
});
