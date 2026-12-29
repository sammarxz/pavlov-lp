import { PECAS_POR_SECAO } from '../dados/tabuleiro-estreito.js';
import { posicao } from '../motor/medida.js';
import { secao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { Curva } from '../utils/curva.js';
import { arredonda } from '../utils/matematica.js';

/* Tabuleiro da tela estreita: o conteúdo tem altura livre, então o caminho é calculado a cada montagem.
   Ele desce por uma margem e troca de lado no começo de cada seção. */
const ESQUERDA = 25;
const DIREITA = 405;
const MEIO = 215;
const RAIO_DA_CURVA = 40;
const INICIO = 104;
const RECUO_DO_PEAO = 22;

const MEDIDAS = {
  largura: 40,
  passo: 42,
  vao: 3,
  raio: 9,
  corpoFaixa: 14,
  corpoPlaca: 13.5,
  corpoNumero: 16,
};

const ANTES_DO_VARAL = [
  'prioridade',
  'metodo',
  'etapas',
  'zero',
  'whats',
  'ativacao',
  'anual',
  'calculadora',
  'mrr',
  'looe',
];
const DEPOIS_DO_VARAL = ['oficina', 'equipe', 'dias'];

/** Troca cada quina por uma curva. */
const arredondaQuinas = (vertices) => {
  const pontos = [vertices[0]];
  for (let i = 1; i < vertices.length - 1; i++) {
    const [antes, quina, depois] = vertices.slice(i - 1, i + 2);
    const distancias = [antes, depois].map((v) => Math.hypot(v[0] - quina[0], v[1] - quina[1]));
    const raio = Math.min(RAIO_DA_CURVA, distancias[0] / 2, distancias[1] / 2);
    const [entra, sai] = [antes, depois].map((v, j) =>
      quina.map((q, eixo) => q + ((v[eixo] - q) / distancias[j]) * raio),
    );
    for (let t = 0; t <= 1; t += 1 / 8) {
      pontos.push(
        quina.map((q, eixo) => (1 - t) ** 2 * entra[eixo] + 2 * t * (1 - t) * q + t * t * sai[eixo]),
      );
    }
  }
  pontos.push(vertices.at(-1));
  return pontos;
};

/** Distribui placa, faixa e casa especial de cada seção que o trecho atravessa. */
const montaBloco = (pontos, travessias, inicio) => {
  const curva = new Curva(pontos);
  const bloco = { pontos, inicio, faixas: [], eventos: [], placas: [] };
  for (const { id, y } of travessias) {
    const { placa, faixa, evento } = PECAS_POR_SECAO[id];
    if (faixa) {
      const lado = id === 'resultados' ? ESQUERDA : (pontos.find((p) => p[1] > y + 60) ?? pontos.at(-1))[0];
      const de = curva.maisPerto(lado, y + 76)[0];
      const ate = de + faixa.length * 9.6 + 34;
      if (ate < curva.comprimento - 40) bloco.faixas.push({ texto: faixa, de, ate });
      if (evento && secao(id).caixa.h > 520 && ate + 130 < curva.comprimento) {
        bloco.eventos.push({ em: ate + 66, linhas: evento });
      }
    }
    if (placa) bloco.placas.push({ ...placa, x: id === 'resultados' ? 176 : MEIO, y: arredonda(y) });
  }
  return bloco;
};

export const tabuleiroEstreito = () => {
  let lado = ESQUERDA;
  /* atravessa de um lado ao outro no alto da seção */
  const atravessa = (vertices, ids) =>
    ids.map((id) => {
      const y = secao(id).caixa.y + 34;
      vertices.push([lado, y]);
      lado = lado === DIREITA ? ESQUERDA : DIREITA;
      vertices.push([lado, y]);
      return { id, y };
    });

  const topo = secao('resultados').caixa.y + 64;
  const varal = secao('depoimentos').caixa;
  const antes = [
    [410, topo],
    [ESQUERDA, topo],
  ];
  const travessiasAntes = [{ id: 'resultados', y: topo }, ...atravessa(antes, ANTES_DO_VARAL)];
  antes.push([lado, varal.y - 2]);

  const portal = posicao($('#portal'));
  const meioDoPortal = portal.x + portal.w / 2;
  const depois = [[lado, varal.y + varal.h + 2]];
  const travessiasDepois = atravessa(depois, DEPOIS_DO_VARAL);
  depois.push([lado, portal.y - 44], [meioDoPortal, portal.y - 44], [meioDoPortal, portal.y + portal.h - 14]);

  const trechos = [antes, depois].map(arredondaQuinas);
  return {
    caminho: trechos.flat().map((ponto) => ponto.map((v) => arredonda(v))),
    partida: INICIO - RECUO_DO_PEAO,
    blocos: [montaBloco(trechos[0], travessiasAntes, INICIO), montaBloco(trechos[1], travessiasDepois)],
    medidas: MEDIDAS,
  };
};
