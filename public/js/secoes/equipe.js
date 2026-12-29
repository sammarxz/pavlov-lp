import { tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { estado } from '../motor/estado.js';
import { medeParado, posicao } from '../motor/medida.js';
import { registraSecao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';

/* Quebra-cabeça: a rolagem aproxima as peças e, no fim, elas se encaixam. */
const ENCAIXADO = 7;

const quebraCabeca = $('#puzzle');
const sprite = spriteDe('#puzzle-spr');
let topo = 0;
let encaixou = false;

em('monta', () => {
  topo = medeParado(() => posicao(quebraCabeca).y);
});

const encaixa = () => {
  sprite.toca('5 6x9 7', 9, { volta: ENCAIXADO });
  if (movimentoReduzido) return;
  tocaSom('encaixe');
  sprite.el.animate(
    [{ transform: 'none' }, { transform: 'translateX(9px) rotate(.8deg)' }, { transform: 'none' }],
    300,
  );
};

registraSecao('equipe', {
  quadro() {
    const base = estado.camera + estado.alturaVista;
    const juntas = movimentoReduzido ? 1 : trecho(base, topo + 90, topo + estado.alturaVista * 0.66);
    if (juntas < 1) sprite.fixa(juntas * 6);
    else if (!encaixou) {
      sprite.fixa(ENCAIXADO);
      encaixa();
    }
    encaixou = juntas >= 1;
  },
});
