/* Estado do motor. Só ele escreve aqui; seções e componentes leem.
   As medidas estão em unidades do mundo (1440 de largura, ou 430 na tela estreita). */
export const estado = {
  pronto: false,
  estreito: false,
  /** Janela, em px */
  larguraJanela: 0,
  alturaJanela: 0,
  /** px da tela por unidade do mundo */
  escala: 1,
  larguraMundo: 1440,
  alturaMundo: 0,
  alturaVista: 800,
  /** Rolagem suavizada, última rolagem possível e altura em que a câmera está */
  rolagem: 0,
  fim: 0,
  camera: 0,
  velocidade: 0,
  /** Cenas em que a câmera para: { id, camera, dura, de, ate } */
  fixas: [],
  /** A página está rolando sozinha até algum lugar */
  viajando: false,
  /** Pede mais um quadro mesmo com a rolagem parada */
  redesenha: false,
};
