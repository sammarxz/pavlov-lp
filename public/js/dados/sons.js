/* Efeitos sonoros, em sounds/<nome>.mp3.
   volume  de 0 a 1
   de, ate trecho usado, em segundos
   folga   tempo mínimo entre dois disparos, em ms
   vozes   quantos podem soar juntos
   varia   variação do tom a cada disparo */
export const SONS = {
  sino: { volume: 0.45, de: 1.848, ate: 3.6 },
  mesa: { volume: 0.2, de: 0.02 },
  casa: { volume: 0.18, folga: 70, varia: 0.06 },
  evento: { volume: 0.2 },
  moeda: { volume: 0.22, folga: 60 },
  zero: { volume: 0.16 },
  buzina: { volume: 0.17, de: 0.03, vozes: 2 },
  dado: { volume: 0.35, de: 0.03 },
  carta: { volume: 0.35, vozes: 2 },
  clique: { volume: 0.37 },
  vitoria: { volume: 0.75, de: 0.03, vozes: 1 },
  encaixe: { volume: 0.4, de: 0.185, ate: 0.6 },
  erro: { volume: 0.32, de: 0.02, vozes: 1 },
  latido: { volume: 0.14, de: 0.02, vozes: 1 },
};
