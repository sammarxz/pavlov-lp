const desenho = (nome, classe = '') =>
  `<svg${classe && ` class="${classe}"`} viewBox="0 0 158 82" aria-hidden="true"><use href="img/simbolos.svg#${nome}" /></svg>`;

export const moeda = (classe) => desenho('moeda', classe);

/** Contorno do lugar de uma moeda que ainda não chegou. */
export const vagaDeMoeda = (classe) => desenho('moeda-vaga', classe);
