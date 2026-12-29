/* Avisos entre módulos que não precisam se conhecer:
   mede     vai medir a página
   monta    a página foi medida e o tabuleiro, desenhado
   quadro   terminou um quadro da animação
   casa, evento, icone, placa   o peão passou por uma peça
   projetos os números do duelo mudaram
   receita  os números da calculadora mudaram */
const ouvintes = new Map();

export const em = (nome, ouvinte) => {
  if (!ouvintes.has(nome)) ouvintes.set(nome, []);
  ouvintes.get(nome).push(ouvinte);
};

export const avisa = (nome, ...dados) => ouvintes.get(nome)?.forEach((ouvinte) => ouvinte(...dados));
