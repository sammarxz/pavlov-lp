import { estado } from '../motor/estado.js';
import { focaSemRolar } from '../motor/navegacao.js';
import { $ } from '../utils/dom.js';
import { tocaSom } from './som.js';

/* Janela em forma de carta. Abre por qualquer elemento com data-carta="nome". */
const modal = $('#modal');
const folha = $('#modal-carta');
const titulo = $('#modal-titulo');
const corpo = $('#modal-corpo');
const resto = ['#menu', '#rolagem', '#painel-som'].map((seletor) => $(seletor));

const cartas = new Map();
let focoAnterior = null;

/** carta: { titulo, cor, largura, html } ou, para conteúdo interativo, { …, monta(corpo) }. */
export const registraCarta = (nome, carta) => cartas.set(nome, carta);

const isolaModal = (aberto) => {
  modal.hidden = !aberto;
  for (const el of resto) el.inert = aberto;
};

const abre = (carta) => {
  if (modal.hidden) focoAnterior = document.activeElement;
  titulo.textContent = carta.titulo;
  folha.style.setProperty('--cor', `var(--${carta.cor})`);
  folha.style.setProperty('--larg', carta.largura ?? '620px');
  corpo.innerHTML = carta.html ?? '';
  carta.monta?.(corpo);
  isolaModal(true);
  corpo.scrollTop = 0;
  folha.focus({ preventScroll: true });
  tocaSom('carta');
};

const fecha = () => {
  if (modal.hidden) return;
  isolaModal(false);
  focaSemRolar(focoAnterior);
  estado.redesenha = true;
};

document.addEventListener('click', ({ target }) => {
  if (target.closest('[data-fecha]')) fecha();
  const botao = target.closest('[data-carta]');
  if (botao) abre(cartas.get(botao.dataset.carta));
});

addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') fecha();
});
