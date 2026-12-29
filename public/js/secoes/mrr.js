import { tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { emCsv, projecao } from '../modelos/receita.js';
import { estado } from '../motor/estado.js';
import { registraSecao } from '../motor/secoes.js';
import { baixaArquivo } from '../utils/arquivo.js';
import { $ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { reais } from '../utils/formato.js';
import { desacelera, limita, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna, escreve, transforma } from '../utils/pintura.js';

/* Escada do MRR: uma barra por mês, e o cachorro salta de uma em uma até a que a rolagem pede. */
const MESES = 12;
const ULTIMO = MESES - 1;
const ALTURA_MAXIMA = 294;
const CHAO = 295;

/* Folha cao-salta: 0 a 4 toma impulso parado, 5 a 7 emenda outro salto, 8 a 20 no ar, 21 e 22 aterrissa,
   23 a 29 se ajeita. A subida fica por conta do código. */
const IMPULSO_PARADO = [0, 1, 2, 3, 4];
const IMPULSO_EMENDADO = [5, 6, 7];
const ANTES_DO_AR = 7;
const QUADROS_NO_AR = [0, 1, 2, 3, 4, 5, 7, 9, 11, 12, 13, 14, 15];
const POUSO = [21, 22];
const AJEITA = 23;
const QUADROS_SE_AJEITANDO = 7;

const ALTURA_DO_SALTO = 44;
const FORA_DA_TELA = 700;

const escada = $('#escada');
const cao = $('#cao-bandeira');
const numero = $('#mrr-num');
const parado = spriteDe('.escada__parado');
const saltando = spriteDe('.escada__salto');

const barras = Array.from({ length: MESES }, (_, i) => {
  const degrau = document.createElement('div');
  degrau.className = 'escada__degrau';
  degrau.innerHTML = `<i class="escada__barra"></i><b class="escada__mes">${i ? i + 1 : 'Mês 1'}</b>`;
  escada.append(degrau);
  return $('.escada__barra', degrau);
});

/* ---------- o salto ---------- */
const salto = {
  /** Barra em que o cachorro está e para que lado olha */
  barra: 0,
  lado: 1,
  /** Salto em andamento: { inicio, para, dura, impulso, saiDoChao } */
  atual: null,
  /** Quando começou a se ajeitar, pisou e apareceu pela última vez */
  ajeita: 0,
  pisou: -Infinity,
  visto: -Infinity,
};

/** Quanto mais atrasado em relação à rolagem, mais rápido ele salta. */
const duracaoDoSalto = (falta) => {
  if (falta > 3) return 300;
  return falta > 1 ? 400 : 540;
};

const comecaSalto = (t, alvo, emendado) => {
  salto.lado = alvo > salto.barra ? 1 : -1;
  salto.ajeita = 0;
  salto.atual = {
    inicio: t,
    para: salto.barra + salto.lado,
    dura: duracaoDoSalto(Math.abs(alvo - salto.barra)) + (emendado ? 0 : 110),
    impulso: emendado ? IMPULSO_EMENDADO : IMPULSO_PARADO,
    saiDoChao: emendado ? 0.2 : 0.32,
  };
};

const seguePara = (alvo, t) => {
  /* estava fora da tela: já aparece no lugar */
  if (movimentoReduzido || t - salto.visto > FORA_DA_TELA) {
    Object.assign(salto, { barra: alvo, lado: 1, atual: null, ajeita: 0 });
  }
  salto.visto = t;
  if (salto.atual && t - salto.atual.inicio >= salto.atual.dura) {
    salto.barra = salto.atual.para;
    salto.atual = null;
    salto.ajeita = t;
  }
  if (!salto.atual && alvo !== salto.barra) {
    comecaSalto(t, alvo, salto.ajeita > 0 && t - salto.ajeita < 90);
  }
};

/** Onde o cachorro está agora: barra (com fração no ar), altura do pulo e quadro; -1 é parado. */
const poseEm = (t) => {
  if (salto.atual) {
    const { inicio, dura, impulso, saiDoChao, para } = salto.atual;
    const u = (t - inicio) / dura;
    const voo = trecho(u, saiDoChao, 0.88);
    const barra = mistura(salto.barra, para, voo);
    const altura = 4 * ALTURA_DO_SALTO * voo * (1 - voo);
    if (u < saiDoChao) {
      const n = Math.floor((u / saiDoChao) * impulso.length);
      return { barra, altura, quadro: impulso[Math.min(impulso.length - 1, n)] };
    }
    if (voo < 1) {
      return { barra, altura, quadro: ANTES_DO_AR + QUADROS_NO_AR.filter((n) => n <= voo * 15.9).length };
    }
    if (salto.pisou < inicio) {
      salto.pisou = t;
      tocaSom('casa');
    }
    return { barra, altura, quadro: POUSO[u < 0.94 ? 0 : 1] };
  }
  if (salto.ajeita) {
    const n = Math.floor((t - salto.ajeita) / 70);
    if (n < QUADROS_SE_AJEITANDO) return { barra: salto.barra, altura: 0, quadro: AJEITA + n };
    salto.ajeita = 0;
  }
  return { barra: salto.barra, altura: 0, quadro: -1 };
};

/* ---------- cena ---------- */
/** Valor entre duas posições vizinhas de uma lista. */
const entreVizinhos = (lista, posicao) => {
  const i = Math.min(ULTIMO, Math.floor(posicao));
  return mistura(lista[i], lista[Math.min(ULTIMO, i + 1)], posicao - i);
};

const desenhaCao = ({ barra, altura, quadro }, alturas) => {
  const largura = (estado.estreito ? 558 : 852) / MESES;
  const x = largura * (barra + 0.5);
  const y = CHAO - entreVizinhos(alturas, barra) - altura;
  alterna(cao, 'is-saltando', quadro >= 0);
  if (quadro >= 0) saltando.fixa(quadro);
  parado.repete('0-11', salto.barra === ULTIMO ? 18 : 12);
  transforma(cao, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${salto.lado})`);
};

const desenhaBarras = (alturas, barraDoCao, alcance, t) => {
  const pisada = trecho(t - salto.pisou, 0, 220);
  barras.forEach((barra, i) => {
    const cresceu = movimentoReduzido ? 1 : desacelera(limita(alcance - i + 1.15));
    /* a barra cede um pouco debaixo dele */
    const cede = i === Math.round(barraDoCao) ? 1 - 0.03 * Math.sin(Math.PI * pisada) : 1;
    barra.style.height = `${alturas[i]}px`;
    transforma(barra, `scaleY(${(cresceu * cede).toFixed(3)})`);
  });
};

registraSecao('mrr', {
  fixa: { faixa: [80, 700], foco: ['#mrr-num', '#escada'], dura: 1300 },
  viva: true,
  semTrilha: true,

  quadro(progresso, { t }) {
    const { mais } = projecao;
    const maior = Math.max(1, ...mais.map(Math.abs));
    const alturas = mais.map((valor) => Math.max(3, (valor / maior) * ALTURA_MAXIMA));
    const pedida = trecho(progresso, 0.05, 0.85) * ULTIMO;

    seguePara(movimentoReduzido ? ULTIMO : Math.floor(pedida + 0.15), t);
    const pose = poseEm(t);
    desenhaCao(pose, alturas);
    desenhaBarras(alturas, pose.barra, Math.max(pedida, pose.barra), t);

    const valor = entreVizinhos(mais, pose.barra);
    escreve(numero, `${valor < 0 ? '−' : '+'}${reais(Math.abs(valor))}`);
  },
});

/* ---------- números ao redor ---------- */
const atualiza = () => {
  $('#mrr-de').textContent = reais(projecao.base.at(-1));
  $('#mrr-para').textContent = reais(projecao.total.at(-1));
  $('#mrr-soma').textContent = reais(projecao.ganho);
  estado.redesenha = true;
};
em('receita', atualiza);
atualiza();

$('#baixar').addEventListener('click', () => {
  baixaArquivo('simulacao-pavlov.csv', `\ufeff${emCsv()}`, 'text/csv;charset=utf-8');
});
