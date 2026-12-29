export const limita = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const mistura = (a, b, t) => a + (b - a) * t;

/** Quanto de [a, b] o valor já percorreu, de 0 a 1. */
export const trecho = (v, a, b) => limita((v - a) / (b - a));

export const arredonda = (v, casas = 1) => Math.round(v * 10 ** casas) / 10 ** casas;

/* Curvas de tempo: recebem e devolvem de 0 a 1. */
export const suaviza = (t) => t * t * (3 - 2 * t);

export const desacelera = (t) => 1 - Math.pow(1 - t, 3);

export const aceleraEFreia = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Passa um pouco do ponto e volta. */
export const estoura = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
};

/** Cai e quica até parar. */
export const quica = (t) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};
