import { TABULEIRO } from '../dados/tabuleiro-largo.js';

const RECUO_DO_PEAO = 36;

/** Tabuleiro da tela larga: o caminho é fixo, no mundo de 1440. */
export const tabuleiroLargo = () => ({
  caminho: TABULEIRO.caminho,
  partida: TABULEIRO.inicio - RECUO_DO_PEAO,
  blocos: [{ ...TABULEIRO, pontos: TABULEIRO.caminho }],
});
