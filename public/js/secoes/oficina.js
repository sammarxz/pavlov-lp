import { dirige } from '../componentes/carro.js';
import { tocaSom } from '../componentes/som.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$, reanima } from '../utils/dom.js';
import { desacelera, limita } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* Frota de carros "Cliente Balcão": uma fila sem fim, que anda sozinha e com a rolagem. */
const LARGURA_DO_CARRO = 324;
const CARROS_DIFERENTES = 4;
const VOLTA = LARGURA_DO_CARRO * CARROS_DIFERENTES;
const COPIAS = 2;
const DURACAO_DO_EMPURRAO = 900;

const fila = $('.frota__fila');
const originais = [...fila.children];
for (let i = 0; i < COPIAS; i++) fila.append(...originais.map((carro) => carro.cloneNode()));

let empurrao = 0;

/** Cada chave manda mais um carro para a fila. */
const empurraFila = () => {
  const de = empurrao;
  const inicio = performance.now();
  const passo = (t) => {
    const u = limita((t - inicio) / DURACAO_DO_EMPURRAO);
    empurrao = de + LARGURA_DO_CARRO * desacelera(u);
    if (u < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
};

for (const chave of $$('.chave')) {
  chave.addEventListener('click', () => {
    reanima(chave, 'is-balancando');
    tocaSom('buzina');
    empurraFila();
  });
}

registraSecao('oficina', {
  viva: true,
  folga: 210,

  quadro(_, { t, camera }) {
    dirige(t, camera);
    const andou = (movimentoReduzido ? 0 : t * 0.05) + camera * 0.45 + empurrao;
    transforma(fila, `translateX(${((andou % VOLTA) - VOLTA).toFixed(1)}px)`);
  },
});
