import { avisa } from '../utils/eventos.js';

/* Simulação da receita recorrente em 12 meses, com e sem melhorias. Taxas em %, valores em R$. */
const MESES = 12;

export const premissas = {
  mrr: 500000,
  churn: 3,
  /** MRR de novos clientes por mês */
  novo: 13000,
  conversaoAtual: 2,
  conversaoNova: 2.5,
  /** Quanto do churn deixa de acontecer */
  reducao: 30,
  expansao: 0,
  /** Meses até as melhorias chegarem à meta */
  prazo: 3,
};

const soma = (valores) => valores.reduce((total, v) => total + v, 0);

/** MRR mês a mês. As melhorias avançam em partes iguais até o prazo. */
const projetaMrr = ({ mrr, churn, novo, prazo }, { conversao = 0, retencao = 0, expansao = 0 } = {}) => {
  const meses = [];
  let atual = mrr;
  for (let mes = 1; mes <= MESES; mes++) {
    const avanco = Math.min(mes / prazo, 1);
    atual = atual * (1 - (churn / 100) * (1 - retencao * avanco)) + novo * (1 + conversao * avanco);
    meses.push(atual * (1 + expansao * avanco));
  }
  return meses;
};

const projeta = (p) => {
  const conversao = p.conversaoNova / p.conversaoAtual - 1;
  const retencao = p.reducao / 100;
  const expansao = p.expansao / 100;
  const base = projetaMrr(p);
  const total = projetaMrr(p, { conversao, retencao, expansao });
  const somaBase = soma(base);
  const somaConversao = soma(projetaMrr(p, { conversao }));
  const somaRetencao = soma(projetaMrr(p, { conversao, retencao }));
  const somaTotal = soma(total);
  return {
    base,
    total,
    /** Receita a mais em cada mês */
    mais: total.map((v, i) => v - base[i]),
    ganho: somaTotal - somaBase,
    ganhoConversao: somaConversao - somaBase,
    ganhoRetencao: somaRetencao - somaConversao,
    ganhoExpansao: somaTotal - somaRetencao,
    variacaoCac: 1 / (1 + conversao) - 1,
    variacaoMrr: total.at(-1) / base.at(-1) - 1,
  };
};

export let projecao = projeta(premissas);

export const ajustaPremissas = (mudancas) => {
  Object.assign(premissas, mudancas);
  premissas.conversaoNova = Math.max(premissas.conversaoNova, premissas.conversaoAtual);
  projecao = projeta(premissas);
  avisa('receita');
};

/** Churn que sobra depois da melhoria. */
export const churnRestante = () => premissas.churn * (1 - premissas.reducao / 100);

/** MRR que o churn leva no primeiro mês. */
export const perdaMensal = () => (premissas.mrr * premissas.churn) / 100;

export const emCsv = () => {
  const { base, total, mais } = projecao;
  const linhas = [
    ['Premissa', 'Valor'],
    ['MRR inicial (R$)', premissas.mrr],
    ['Churn mensal (%)', premissas.churn],
    ['MRR novo por mês (R$)', premissas.novo],
    ['Conversão atual (%)', premissas.conversaoAtual],
    ['Conversão simulada (%)', premissas.conversaoNova],
    ['Redução relativa do churn (%)', premissas.reducao],
    ['Novas fontes de receita (%)', premissas.expansao],
    ['Prazo (meses)', premissas.prazo],
    [],
    ['Mês', 'Cenário atual', 'Com melhorias', 'Receita a mais'],
    ...base.map((valor, i) => [i + 1, valor, total[i], mais[i]].map(Math.round)),
  ];
  return linhas.map((linha) => linha.map((v) => String(v).replace('.', ',')).join(';')).join('\r\n');
};
