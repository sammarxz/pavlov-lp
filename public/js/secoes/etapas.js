import { moeda } from '../componentes/moeda.js';
import { spriteDe } from '../componentes/sprite.js';
import { estado } from '../motor/estado.js';
import { medeParado, posicao } from '../motor/medida.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { desacelera, limita, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* Cinco etapas: cada uma entra de um lado, e a arte se mexe conforme sobe na tela. */
const ima = $('#ima');

const moedas = Array.from({ length: 8 }, () => {
  const el = document.createElement('span');
  el.className = 'ima__moeda';
  el.innerHTML = moeda();
  ima.append(el);
  return el;
});

/** O ímã faz força, as moedas chegam e ele relaxa. */
const quadroDoIma = (v) => {
  if (v < 0.18) return v * 6;
  if (v < 0.92) return mistura(1, 17, trecho(v, 0.18, 0.92));
  return mistura(17, 24.9, trecho(v, 0.92, 1));
};

const doComecoAoFim = (sprite) => (v) => sprite.fixa(v * (sprite.quadros - 0.01));

/* Artes que seguem a rolagem; as outras tocam sozinhas */
const spriteDoIma = spriteDe('[data-sprite="ima"]');
const ANIMA = {
  1: (v) => spriteDoIma.fixa(quadroDoIma(v)),
  4: doComecoAoFim(spriteDe('.etapa[data-etapa="4"] .sprite')),
  5: doComecoAoFim(spriteDe('.etapa[data-etapa="5"] .sprite')),
};

const etapas = $$('.etapa').map((el, i) => ({
  arte: $('.etapa__arte, .ima', el),
  textos: $$('.titulo, .texto', el),
  lado: i % 2 ? -1 : 1,
  anima: ANIMA[el.dataset.etapa],
  y: 0,
}));

em('monta', () => {
  medeParado(() => {
    for (const etapa of etapas) etapa.y = posicao(etapa.arte).y;
  });
});

const atraiMoedas = (base, y) => {
  moedas.forEach((el, i) => {
    const v = movimentoReduzido
      ? 1
      : limita(trecho(base, y + 80, y + estado.alturaVista * 0.9) * 2.1 - i * 0.13);
    const puxao = v * v;
    const poloDeCima = i % 2;
    const x = mistura(650 + i * 34, (poloDeCima ? 318 : 322) + i * 4, puxao);
    const altura = mistura(-120 + i * 74, poloDeCima ? 158 : 240, puxao);
    const balanco = Math.sin(v * 9 + i) * 14 * (1 - v);
    transforma(
      el,
      `translate(${x.toFixed(1)}px,${(altura + balanco).toFixed(1)}px) rotate(${((1 - v) * 540).toFixed(0)}deg) scale(${v >= 1 ? 0 : 1})`,
    );
  });
};

const entraPeloLado = ({ arte, textos, lado, y }, base) => {
  const entrada = movimentoReduzido ? 1 : trecho(base, y - 60, y + estado.alturaVista * 0.42);
  const distancia = lado * (estado.estreito ? 60 : 220);
  const falta = 1 - desacelera(entrada);
  arte.style.translate = `${(falta * distancia).toFixed(1)}px 0`;
  arte.style.rotate = `${((falta * distancia) / 14).toFixed(2)}deg`;
  textos.forEach((texto, i) => {
    const faltaTexto = 1 - desacelera(limita(entrada * 1.2 - i * 0.1));
    texto.style.translate = `${(faltaTexto * -distancia * 0.3).toFixed(1)}px 0`;
  });
};

registraSecao('etapas', {
  quadro() {
    const base = estado.camera + estado.alturaVista;
    for (const etapa of etapas) {
      etapa.anima?.(trecho(base, etapa.y + 190, etapa.y + estado.alturaVista * 0.86));
      entraPeloLado(etapa, base);
    }
    atraiMoedas(base, etapas[0].y);
  },
});
