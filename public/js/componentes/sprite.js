import { FOLHAS } from '../dados/folhas.js';
import { estado } from '../motor/estado.js';
import { secao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { limita } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';

/** "3" é um quadro, "3x4" segura quatro tempos, "3-9" vai do 3 ao 9 e "9-3" volta. */
const leSequencia = (texto) =>
  texto.split(' ').flatMap((item) => {
    const [quadros, vezes = 1] = item.split('x');
    const [de, ate = de] = quadros.split('-').map(Number);
    const sentido = ate < de ? -1 : 1;
    return Array.from({ length: Math.abs(ate - de) + 1 }, (_, i) => de + i * sentido).flatMap((quadro) =>
      Array(Number(vezes)).fill(quadro),
    );
  });

const porcentoDaFolha = (posicao, total) => (total > 1 ? (posicao / (total - 1)) * 100 : 0);

/* Animação em folha de quadros. Com movimento reduzido, fica no quadro de repouso. */
class Sprite {
  #janela;
  #folha;
  #quadro = -1;
  /** O que está tocando agora: { sequencia, fps, uma, volta, aoFim } */
  #tocando;
  /** O laço para onde volta depois de tocar uma vez */
  #laco = null;
  #inicio = Math.random() * -3000;

  constructor(el) {
    const nome = el.dataset.sprite;
    const folha = FOLHAS[nome];
    const { colunas, linhas, laco, fps, repouso = 0, proporcao, janela } = folha;
    this.el = el;
    this.secao = secao(el.closest('.l-secao').id);
    this.quadros = folha.quadros;
    this.endereco = `img/sprites/${nome}.webp`;
    this.carregado = false;
    this.#folha = folha;
    this.#janela = el.firstElementChild;
    if (proporcao) el.style.aspectRatio = proporcao;
    ['left', 'top', 'width', 'height'].forEach((lado, i) => {
      this.#janela.style[lado] = `${janela[i]}%`;
    });
    this.#janela.style.backgroundSize = `${colunas * 100}% ${linhas * 100}%`;
    if (laco) this.#laco = { chave: laco, sequencia: leSequencia(laco), fps };
    this.#tocando = this.#laco;
    this.#mostra(Number(el.dataset.repouso ?? repouso));
  }

  #mostra(n) {
    const quadro = limita(Math.floor(n), 0, this.quadros - 1);
    if (quadro === this.#quadro) return;
    this.#quadro = quadro;
    const { colunas, linhas } = this.#folha;
    const x = porcentoDaFolha(quadro % colunas, colunas);
    const y = porcentoDaFolha(Math.floor(quadro / colunas), linhas);
    this.#janela.style.backgroundPosition = `${x}% ${y}%`;
  }

  /** Para num quadro. É o modo das cenas guiadas pela rolagem. */
  fixa(quadro) {
    if (movimentoReduzido) return;
    this.#tocando = this.#laco = null;
    this.#mostra(quadro);
  }

  /** Repete a sequência sem parar. */
  repete(sequencia, fps) {
    const chave = `${sequencia}@${fps}`;
    if (movimentoReduzido || this.#laco?.chave === chave) return;
    this.#laco = { chave, sequencia: leSequencia(sequencia), fps };
    if (this.#tocando?.uma) return;
    this.#tocando = this.#laco;
    this.#inicio = performance.now();
  }

  /** Toca uma vez e volta ao laço ou, sem laço, para no quadro `volta`. */
  toca(sequencia, fps, { volta, aoFim } = {}) {
    if (movimentoReduzido) return;
    this.#tocando = { sequencia: leSequencia(sequencia), fps, uma: true, volta, aoFim };
    this.#inicio = performance.now();
  }

  avanca(t) {
    if (!this.#tocando) return;
    const { sequencia, fps, uma, volta, aoFim } = this.#tocando;
    const n = Math.floor(((t - this.#inicio) / 1000) * fps);
    if (uma && n >= sequencia.length) {
      this.#tocando = this.#laco;
      this.#inicio = t;
      if (!this.#laco) this.#mostra(volta ?? sequencia.at(-1));
      aoFim?.();
      return;
    }
    const passo = ((n % sequencia.length) + sequencia.length) % sequencia.length;
    this.#mostra(sequencia[passo]);
  }

  carrega() {
    if (this.carregado) return;
    this.carregado = true;
    this.#janela.style.backgroundImage = `url(${this.endereco})`;
  }
}

const porElemento = new Map($$('[data-sprite]').map((el) => [el, new Sprite(el)]));
const sprites = [...porElemento.values()];

export const spriteDe = (alvo) => porElemento.get(typeof alvo === 'string' ? $(alvo) : alvo);

/* ---------- carga: primeiro o que está perto; o resto, com a página ociosa ---------- */
const estaPerto = ({ secao: { caixa } }) =>
  caixa.y < estado.camera + estado.alturaVista * 3 &&
  caixa.y + caixa.h > estado.camera - estado.alturaVista * 2;

em('quadro', () => {
  for (const sprite of sprites) if (!sprite.carregado && estaPerto(sprite)) sprite.carrega();
});

const carregaProximo = () => {
  const sprite = sprites.find((s) => !s.carregado);
  if (!sprite) return;
  const imagem = new Image();
  imagem.onload = imagem.onerror = () => {
    sprite.carrega();
    setTimeout(carregaProximo, 60);
  };
  imagem.src = sprite.endereco;
};
addEventListener('load', () => setTimeout(carregaProximo, 1200));

/* ---------- só anima o que está na tela ---------- */
const anima = (t) => {
  requestAnimationFrame(anima);
  if (document.hidden) return;
  for (const sprite of sprites) if (sprite.carregado && sprite.secao.visivel) sprite.avanca(t);
};
if (!movimentoReduzido) requestAnimationFrame(anima);
