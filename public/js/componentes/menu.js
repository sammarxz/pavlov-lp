import { estado } from '../motor/estado.js';
import { vaiParaSecao } from '../motor/navegacao.js';
import { secao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { alterna } from '../utils/pintura.js';
import { ligaSom, tocaSom } from './som.js';

const menu = $('#menu');
const logo = $('#menu-logo');
const botao = $('#menu-abre');
const painelSom = $('#painel-som');

/* Cada item fica marcado do começo da própria seção até o começo da seção `ate` */
const ATE = {
  prioridade: 'metodo',
  metodo: 'whats',
  whats: 'calculadora',
  calculadora: 'looe',
  dias: 'diagnostico',
};
const itens = $$('.menu__nav .menu__item').map((el) => {
  const id = el.hash.slice(1);
  return { el, de: secao(id), ate: secao(ATE[id]) };
});

/* ---------- some ao descer, volta ao subir ---------- */
let ultimaRolagem = 0;

const escondeOuMostra = () => {
  const andou = estado.rolagem - ultimaRolagem;
  if (Math.abs(andou) <= 3) return;
  ultimaRolagem = estado.rolagem;
  const emUso = menu.contains(document.activeElement) || menu.classList.contains('is-aberto');
  menu.classList.toggle('is-oculto', andou > 0 && estado.camera > 8 && !emUso);
};

const marcaItemAtual = () => {
  const meio = estado.camera + estado.alturaVista / 2;
  for (const { el, de, ate } of itens) {
    const atual = meio >= de.caixa.y && meio < ate.caixa.y;
    alterna(el, 'is-atual', atual);
    if (atual) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  }
};

em('quadro', () => {
  const { camera, alturaVista } = estado;
  escondeOuMostra();
  marcaItemAtual();
  alterna(menu, 'is-solto', camera > 8);
  const foraDaTrilha =
    camera < alturaVista * 0.7 || camera > secao('diagnostico').caixa.y - alturaVista * 0.5;
  alterna(painelSom, 'is-oculto', foraDaTrilha);
});

/* ---------- menu da tela estreita ---------- */
const defineAberto = (aberto) => {
  menu.classList.toggle('is-aberto', aberto);
  botao.setAttribute('aria-expanded', aberto);
};

botao.addEventListener('click', () => defineAberto(!menu.classList.contains('is-aberto')));

document.addEventListener('click', ({ target }) => {
  if (target.closest('a[href^="#"]')) defineAberto(false);
});

addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') defineAberto(false);
});

/* ---------- o logo é um sino ---------- */
logo.addEventListener('click', () => {
  ligaSom();
  tocaSom('sino');
  $('.logo', logo).animate(
    [{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '0deg' }],
    420,
  );
  if (estado.rolagem > 200) vaiParaSecao('inicio');
});
