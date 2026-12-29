import { avisa } from '../utils/eventos.js';

/* Qual projeto fazer primeiro? `a` é refazer o onboarding; `b`, recuperar pagamentos.
   O mesmo time faz os dois em sequência, e cada um rende a partir da entrega. */
const EXEMPLO = {
  a: { receita: 40000, semanas: 8 },
  b: { receita: 18000, semanas: 1 },
};
const MESES_POR_SEMANA = 12 / 52;

export const projetos = structuredClone(EXEMPLO);

/** Compara as duas ordens. Diferença positiva quer dizer que começar por `b` rende mais. */
export const comparaOrdens = ({ a, b } = projetos) => {
  const ganhoB = b.receita * MESES_POR_SEMANA * a.semanas;
  const ganhoA = a.receita * MESES_POR_SEMANA * b.semanas;
  const diferenca = Math.round(ganhoB) - Math.round(ganhoA);
  return { ganhoA, ganhoB, diferenca, primeiro: diferenca < 0 ? 'a' : 'b', semanas: a.semanas + b.semanas };
};

export const ajustaProjetos = ({ a, b }) => {
  Object.assign(projetos.a, a);
  Object.assign(projetos.b, b);
  avisa('projetos');
};

export const restauraExemplo = () => ajustaProjetos(EXEMPLO);
