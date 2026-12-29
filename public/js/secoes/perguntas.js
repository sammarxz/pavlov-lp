import { voa } from '../componentes/festa.js';
import { tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { RESPOSTAS } from '../dados/textos.js';
import { rolagemPara } from '../motor/camera.js';
import { estado } from '../motor/estado.js';
import { posicao } from '../motor/medida.js';
import { vaiAte } from '../motor/navegacao.js';
import { $, $$, reanima } from '../utils/dom.js';
import { movimentoReduzido } from '../utils/movimento.js';

/* Perguntas frequentes: a carta escolhida voa até a mesa e vira a resposta. */
const TEMPO_DO_VOO = 380;
const ESPERA_DA_RESPOSTA = 300;

const mesa = $('#aberta');
const dealer = $('#dealer');
const spriteDoDealer = spriteDe('#dealer .sprite');
const cartas = $$('.baralho__carta');

const jogaNaMesa = (carta) => {
  const de = carta.getBoundingClientRect();
  const ate = mesa.getBoundingClientRect();
  const escala = de.width / carta.offsetWidth;
  const destino = `translate(${ate.left + ate.width * 0.3}px,${ate.top + ate.height * 0.2}px) scale(${escala})`;

  const copia = carta.cloneNode(true);
  Object.assign(copia.style, {
    position: 'absolute',
    width: `${carta.offsetWidth}px`,
    height: `${carta.offsetHeight}px`,
    margin: 0,
    transformOrigin: '0 0',
  });
  voa(
    copia,
    [
      { transform: `translate(${de.left}px,${de.top}px) scale(${escala})` },
      { transform: `${destino} rotate(200deg)`, opacity: 1, offset: 0.9 },
      { transform: `${destino} rotate(220deg)`, opacity: 0 },
    ],
    { duration: TEMPO_DO_VOO, easing: 'cubic-bezier(.4,0,.2,1)' },
  );
  reanima(dealer, 'is-dando');
  spriteDoDealer.toca('5-8 9x5 10x3 11x3 12-16', 18);
};

const mostraResposta = (carta) => {
  const i = cartas.indexOf(carta);
  mesa.style.setProperty('--cor', carta.style.getPropertyValue('--cor'));
  $('.resposta__numero', mesa).textContent = i + 1;
  $('.resposta__pergunta', mesa).textContent = $('.baralho__pergunta', carta).textContent;
  $('.resposta__texto', mesa).textContent = RESPOSTAS[i];
  reanima(mesa, 'is-entrando');
  if (!estado.estreito) return;
  const { y } = posicao(mesa);
  if (y < estado.camera + 10) vaiAte(rolagemPara(y - 90), 0.6);
};

for (const carta of cartas) {
  carta.addEventListener('click', () => {
    if (carta.getAttribute('aria-expanded') === 'true') return;
    if (!movimentoReduzido) jogaNaMesa(carta);
    for (const outra of cartas) outra.setAttribute('aria-expanded', outra === carta);
    tocaSom('carta');
    setTimeout(() => mostraResposta(carta), movimentoReduzido ? 0 : ESPERA_DA_RESPOSTA);
  });
}
