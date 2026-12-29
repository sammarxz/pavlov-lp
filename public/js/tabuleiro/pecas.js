import { ICONES } from '../dados/icones.js';
import { secaoEm, secoes } from '../motor/secoes.js';
import { arredonda as r } from '../utils/matematica.js';
import { Curva } from '../utils/curva.js';

/* Desenha as peças da trilha em SVG. Vale para a tela larga e para a estreita: só mudam as medidas.
   largura e passo são o tamanho da casa; vao, o espaço entre elas; os corpos são tamanhos de texto. */
const MEDIDAS = {
  largura: 78,
  passo: 79.6,
  vao: 5,
  raio: 16,
  corpoFaixa: 21,
  corpoPlaca: 19,
  corpoNumero: 30,
};

const TINTA = '#181612';
const PAPEL = '#faf7f2';
const CORES = {
  azul: '#3ea9f5',
  amarelo: '#ffba12',
  rosa: '#ff83b6',
  lima: '#c9c92b',
  laranja: '#ff481f',
  papel: PAPEL,
};

const GRAUS = 180 / Math.PI;
const CAMADA = { casas: 0, faixas: 1, simbolos: 2, placas: 3 };
const PASSO_DO_CONTORNO = 7;

const pincel = document.createElement('canvas').getContext('2d');
const larguraDoTexto = (texto, corpo, fonte = '600 {}px Switzer') => {
  pincel.font = fonte.replace('{}', corpo);
  return pincel.measureText(texto).width;
};

const temaEm = (y) => secaoEm(y)?.tema ?? 'creme';
const lugar = (x, y) => `data-lugar="${r(x)},${r(y)}"`;

class Desenho {
  constructor(bloco, medidas) {
    this.bloco = bloco;
    this.m = medidas;
    this.meia = medidas.largura / 2;
    this.curva = new Curva(bloco.pontos);
    this.pecas = [];
    this.ocupado = [];
    this.casas = [];
    this.vazias = secoes.filter((s) => s.semTrilha).map((s) => s.caixa);
  }

  /** Nas seções sem trilha fica só o conteúdo: nenhuma peça entra nelas. */
  some(y) {
    const margem = this.m.largura * 0.55;
    return this.vazias.some((v) => y > v.y - margem && y < v.y + v.h + margem);
  }

  poe(y, camada, svg) {
    if (!this.some(y)) this.pecas.push({ y, camada, svg });
  }

  /** Ponto a `h` do centro da trilha, para um lado ou para o outro. */
  aoLado(s, h) {
    const [x, y, dx, dy] = this.curva.em(s);
    return `${r(x - dy * h)} ${r(y + dx * h)}`;
  }

  /** Contorno de cantos redondos que acompanha a curva entre duas distâncias, já com o vão. */
  contorno(inicio, fim) {
    const h = this.meia;
    const de = inicio + this.m.vao / 2;
    const ate = fim - this.m.vao / 2;
    const raio = Math.min(this.m.raio, (ate - de) / 2.2, h * 0.9);
    const p = (s, lado) => this.aoLado(s, lado);
    let d = `M${p(de + raio, h)}`;
    for (let s = de + raio + PASSO_DO_CONTORNO; s < ate - raio; s += PASSO_DO_CONTORNO) d += `L${p(s, h)}`;
    d += `L${p(ate - raio, h)}Q${p(ate, h)} ${p(ate, h - raio)}`;
    d += `L${p(ate, raio - h)}Q${p(ate, -h)} ${p(ate - raio, -h)}`;
    for (let s = ate - raio - PASSO_DO_CONTORNO; s > de + raio; s -= PASSO_DO_CONTORNO) d += `L${p(s, -h)}`;
    d += `L${p(de + raio, -h)}Q${p(de, -h)} ${p(de, raio - h)}`;
    return `${d}L${p(de, h - raio)}Q${p(de, h)} ${p(de + raio, h)}Z`;
  }

  desenha() {
    const {
      faixas = [],
      eventos = [],
      numeros = [],
      icones = [],
      notas = [],
      placas = [],
      inicio,
    } = this.bloco;
    faixas.forEach((faixa) => this.faixa(faixa));
    eventos.forEach((evento) => this.evento(evento));
    if (inicio) this.inicio(inicio);
    this.casasComuns();
    this.numeros(numeros);
    icones.forEach((icone) => this.icone(icone));
    notas.forEach((nota) => this.nota(nota));
    placas.forEach((placa) => this.placa(placa));
    return this.pecas;
  }

  /** Peça comprida com um texto que acompanha a curva. */
  faixa({ texto, de, ate }) {
    const { largura, corpoFaixa } = this.m;
    const inicio = Math.min(de, ate);
    const fim = Math.max(de, ate);
    const comprimento = fim - inicio;
    const amostras = Array.from({ length: 24 }, (_, i) => this.curva.em(inicio + (comprimento * i) / 23)[1]);
    if (amostras.some((y) => this.some(y))) return;
    this.ocupado.push([inicio, fim]);

    const cabe = comprimento - largura * 0.7;
    const natural = larguraDoTexto(texto, corpoFaixa) + texto.length * 0.6;
    const corpo = corpoFaixa * Math.min(1, cabe / natural);
    const sentido = de > ate ? -1 : 1;
    const base = [];
    for (let s = 0; s <= comprimento; s += 8)
      base.push(this.aoLado(de + s * sentido, corpo * 0.35 * sentido));

    const [xi, yi] = this.curva.em(inicio);
    const y = this.curva.em((inicio + fim) / 2)[1];
    const id = `faixa-${r(inicio, 0)}-${r(yi, 0)}`;
    this.poe(
      y,
      CAMADA.faixas,
      `<g class="trilha__faixa" data-tema="${temaEm(y)}" ${lugar(xi, yi)}>
        <path d="${this.contorno(inicio, fim)}"/>
        <path id="${id}" d="M${base.join('L')}" fill="none"/>
        <text font-size="${r(corpo)}" letter-spacing=".6" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${texto}</textPath></text>
      </g>`,
    );
  }

  /** Casa especial, de três linhas. */
  evento({ em, linhas }) {
    const { largura } = this.m;
    const meio = largura * 0.97;
    const ponto = this.curva.em(em);
    const [x, y] = ponto;
    this.ocupado.push([em - meio, em + meio]);
    this.casas.push({ s: em, ponto });
    const textos = linhas.map((linha, i) => {
      const texto = linha.toUpperCase();
      const corpo = Math.min(
        largura * 0.25,
        (largura - 14) / (larguraDoTexto(texto, 100, '400 {}px Anton') / 100),
      );
      const ultima = i === linhas.length - 1;
      const topo = y + (i - 1) * largura * 0.33 + (ultima ? largura * 0.08 : 0) - largura * 0.03;
      return `<text class="trilha__rotulo${ultima ? ' trilha__rotulo--final' : ''}" font-size="${r(corpo)}" transform="translate(${r(x)} ${r(topo)})">${texto}</text>`;
    });
    this.poe(
      y,
      CAMADA.faixas,
      `<g class="trilha__evento" data-tema="${temaEm(y)}">
        <path class="trilha__casa trilha__casa--evento" ${lugar(x, y)} d="${this.contorno(em - meio, em + meio)}"/>
        ${textos.join('')}
      </g>`,
    );
  }

  /** Casa de partida: uma peça só, com o nome e o lugar do peão. */
  inicio(comprimento) {
    const { largura, corpoPlaca } = this.m;
    const [x, y, dx, dy] = this.curva.em((comprimento - largura * 0.86) / 2 + largura * 0.06);
    this.ocupado.push([0, comprimento]);
    this.poe(
      y,
      CAMADA.faixas,
      `<g class="trilha__inicio">
        <path d="${this.contorno(0, comprimento)}"/>
        <text class="trilha__nome" font-size="${corpoPlaca}" transform="translate(${r(x)} ${r(y)}) rotate(${r(Math.atan2(-dy, -dx) * GRAUS)})" y="1">INÍCIO</text>
      </g>`,
    );
  }

  /** Casas comuns, repartidas por igual entre as peças compridas. */
  casasComuns() {
    const { passo } = this.m;
    const fim = this.curva.comprimento;
    this.ocupado.sort((a, b) => a[0] - b[0]);
    let livre = 0;
    for (const [de, ate] of [...this.ocupado, [fim, fim]]) {
      const n = Math.max(0, Math.round((de - livre) / passo));
      const tamanho = (de - livre) / n;
      for (let i = 0; i < n; i++) {
        const s = livre + tamanho * (i + 0.5);
        const ponto = this.curva.em(s);
        const [x, y] = ponto;
        this.casas.push({ s, ponto });
        this.poe(
          y,
          CAMADA.casas,
          `<path class="trilha__casa" data-tema="${temaEm(y)}" ${lugar(x, y)} d="${this.contorno(livre + tamanho * i, livre + tamanho * (i + 1))}"/>`,
        );
      }
      livre = Math.max(livre, ate);
    }
    this.casas.sort((a, b) => a.s - b.s);
  }

  casaPerto(s) {
    return this.casas.reduce((perto, casa) => (Math.abs(casa.s - s) < Math.abs(perto.s - s) ? casa : perto));
  }

  /** Cada número ocupa uma casa, sempre depois da anterior. */
  numeros(numeros) {
    let ultima = -1;
    for (const { numero, em } of numeros) {
      let casa = this.casaPerto(em);
      while (casa.s <= ultima) casa = this.casas[this.casas.indexOf(casa) + 1];
      ultima = casa.s;
      const [x, y] = casa.ponto;
      this.poe(
        y,
        CAMADA.simbolos,
        `<text class="trilha__rotulo trilha__rotulo--numero" font-size="${this.m.corpoNumero}" transform="translate(${r(x)} ${r(y + 1)})">${numero}</text>`,
      );
    }
  }

  icone({ desenho, em }) {
    const [x, y] = this.casaPerto(em).ponto;
    const claro = temaEm(y) === 'escuro';
    for (const { d, dx, dy, traco } of ICONES[desenho]) {
      const contorno = traco ? ` fill="none" stroke="${claro ? PAPEL : TINTA}" stroke-width="${traco}"` : '';
      this.poe(
        y,
        CAMADA.simbolos,
        `<g transform="translate(${r(x + dx)} ${r(y + dy)})"><path class="trilha__icone${claro ? ' trilha__icone--claro' : ''}" ${lugar(x, y)} d="${d}"${contorno}/></g>`,
      );
    }
  }

  /** Anotação à mão, acima da trilha e sempre legível. */
  nota({ texto, em }) {
    const [x, y, dx, dy] = this.curva.em(em);
    let giro = Math.atan2(dy, dx) * GRAUS;
    if (giro > 90) giro -= 180;
    if (giro < -90) giro += 180;
    this.poe(
      y,
      CAMADA.simbolos,
      `<text class="nota-mao" transform="translate(${r(x)} ${r(y - this.meia - 20)}) rotate(${r(giro - 1.5)})">${texto}</text>`,
    );
  }

  placa({ nome, x, y, cor, giro = 0, numero, secao }) {
    const corpo = this.m.corpoPlaca;
    const texto = nome.toUpperCase();
    const largura = larguraDoTexto(texto, corpo) + texto.length * 0.2 + corpo * (numero ? 4 : 2.3);
    const altura = corpo * 2.35;
    const xNumero = r((altura - largura) / 2);
    const selo = numero
      ? `<circle cx="${xNumero}" cy="0" r="${r(altura / 2 - 5)}" fill="${TINTA}"/>
         <text class="trilha__rotulo" font-size="${r(corpo * 1.1)}" fill="${PAPEL}" transform="translate(${xNumero} 1)">${numero}</text>`
      : '';
    this.poe(
      y,
      CAMADA.placas,
      `<g class="trilha__placa" ${secao ? `data-secao="${secao}" ` : ''}${lugar(x, y)}>
        <g transform="translate(${r(x)} ${r(y)}) rotate(${giro - 1})">
          <rect x="${r(-largura / 2)}" y="${r(-altura / 2)}" width="${r(largura)}" height="${r(altura)}" rx="${r(altura / 2)}" fill="${CORES[cor]}"/>
          ${selo}
          <text class="trilha__nome" font-size="${corpo}" x="${r(numero ? corpo * 0.95 : 0)}" y="1">${texto}</text>
        </g>
      </g>`,
    );
  }
}

/** Desenha os blocos e devolve o SVG em fatias, para o navegador só pintar o que está na tela. */
const ALTURA_DA_FATIA = 1400;

export const desenhaPecas = (blocos, larguraMundo, medidas = {}) => {
  const pecas = blocos.flatMap((bloco) => new Desenho(bloco, { ...MEDIDAS, ...medidas }).desenha());
  const fatias = new Map();
  for (const peca of pecas) {
    const n = Math.max(0, Math.floor(peca.y / ALTURA_DA_FATIA));
    if (!fatias.has(n)) fatias.set(n, []);
    fatias.get(n).push(peca);
  }
  return [...fatias.keys()]
    .sort((a, b) => a - b)
    .map((n) => {
      const topo = n * ALTURA_DA_FATIA;
      const svg = fatias
        .get(n)
        .sort((a, b) => a.camada - b.camada)
        .map((peca) => peca.svg)
        .join('');
      return `<svg width="${larguraMundo}" height="${ALTURA_DA_FATIA}" viewBox="0 0 ${larguraMundo} ${ALTURA_DA_FATIA}" style="top: ${topo}px"><g transform="translate(0 ${-topo})">${svg}</g></svg>`;
    })
    .join('');
};
