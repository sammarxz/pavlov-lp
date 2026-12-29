import { estado } from '../motor/estado.js';
import { secaoEm } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { mistura, suaviza, trecho } from '../utils/matematica.js';
import { alterna } from '../utils/pintura.js';
import { inicioDaRota, trilhaNaRolagem } from './rota.js';
import { acendeAte, trilha, vazioEntre } from './trilha.js';

const peao = $('#peao');
const corpo = $('.peao__corpo', peao);
const sombra = $('.peao__sombra', peao);

const SALTOS_NO_ATALHO = 6;

/* Quando o peão sai do chão e quando pousa, em cada jeito de pular */
const PULO = [0.18, 0.82];
const PASSO_LONGO = [0.3, 0.7];
const PELO_ATALHO = [0.08, 0.92];

const chao = () => (estado.estreito ? 5 : 12);

const desenha = ([x, y], { altura = 0, achata = 1, giro = 0 } = {}) => {
  const yDoChao = y + chao();
  const escala = estado.estreito ? 0.6 : 1;
  alterna(peao, 'peao--claro', secaoEm(yDoChao)?.tema === 'vermelho');
  peao.style.transform = `translate(${x.toFixed(1)}px,${yDoChao.toFixed(1)}px)`;
  corpo.style.transform = `translateY(${(-altura).toFixed(1)}px) scale(${(escala * (2 - achata)).toFixed(3)},${(escala * achata).toFixed(3)}) rotate(${giro.toFixed(1)}deg)`;
  sombra.style.transform = `scale(${(escala * (1 - Math.min(0.6, altura / 160))).toFixed(3)})`;
  sombra.style.opacity = 1 - Math.min(0.7, altura / 170);
};

/** Paradas em volta da distância `s`: [de, ate]. */
const paradasEm = (s) => {
  const { paradas } = trilha;
  const i = Math.max(
    0,
    Math.min(
      paradas.length - 2,
      paradas.findLastIndex((p) => p <= s),
    ),
  );
  return [paradas[i], paradas[i + 1]];
};

/* Cada jeito de pular devolve { ponto, altura } no avanço `t`; `arco` vai de 0 a 1 e volta. */
const pula = (de, ate, t, arco) => ({
  ponto: trilha.curva.em(mistura(de, ate, t)),
  altura: arco * (estado.estreito ? 15 : 28),
});

const daPassoLongo = (de, ate, t, arco) => {
  const [xa, ya] = trilha.curva.em(de);
  const [xb, yb] = trilha.curva.em(ate);
  const esforco = 1 + Math.min(4, Math.hypot(xb - xa, yb - ya) / 130);
  return {
    ponto: [mistura(xa, xb, t), mistura(ya, yb, t)],
    altura: pula(de, ate, t, arco).altura * esforco,
  };
};

const vaiPeloAtalho = (de, ate, t, arco) => {
  const { ponto } = trilha.atalho;
  /* o arco não começa bem no centro das casas: a diferença se desfaz pelo caminho */
  const desvio = [
    [de, 0],
    [ate, 1],
  ].map(([s, u]) => [0, 1].map((eixo) => trilha.curva.em(s)[eixo] - ponto(u)[eixo]));
  return {
    ponto: ponto(t).map((v, eixo) => v + mistura(desvio[0][eixo], desvio[1][eixo], t)),
    altura: Math.abs(Math.sin(Math.PI * SALTOS_NO_ATALHO * t)) * 12 * Math.min(1, arco * 4),
  };
};

const jeitoDePular = (de, ate) => {
  const { atalho } = trilha;
  if (atalho && de === atalho.de && ate === atalho.ate) return [vaiPeloAtalho, PELO_ATALHO];
  if (ate - de > (estado.estreito ? 90 : 150)) return [daPassoLongo, PASSO_LONGO];
  return [pula, PULO];
};

/** Põe o peão onde a rolagem pede. */
export const movePeao = () => {
  const { rolagem, camera, alturaVista } = estado;
  const { curva, partida } = trilha;
  if (rolagem < inicioDaRota()) {
    desenha(curva.em(partida));
    acendeAte(-1);
    return;
  }
  const s = trilhaNaRolagem(rolagem);
  const [de, ate] = paradasEm(s);

  /* seção sem trilha no caminho: espera na última casa e reaparece na primeira depois dela */
  const vazio = vazioEntre(curva.em(de)[1], curva.em(ate)[1]);
  if (vazio) {
    const parada = camera + alturaVista / 2 < vazio.y + vazio.h / 2 ? de : ate;
    desenha(curva.em(parada));
    acendeAte(parada);
    return;
  }

  const [jeito, [sai, pousa]] = jeitoDePular(de, ate);
  const u = trecho(s, de, ate);
  const t = suaviza(trecho(u, sai, pousa));
  const arco = Math.sin(Math.PI * trecho(u, sai, pousa));
  const { ponto, altura } = jeito(de, ate, t, arco);
  /* se encolhe antes de sair e ao pousar */
  const firme = Math.min(1, u / sai, (1 - u) / (1 - pousa));
  const paraDireita = curva.em(mistura(de, ate, t))[2] >= -0.2;
  desenha(ponto, {
    altura,
    achata: 1 - (1 - firme) * 0.1,
    giro: Math.sin(t * Math.PI) * (paraDireita ? 7 : -7),
  });
  acendeAte(mistura(de, ate, t));
};
