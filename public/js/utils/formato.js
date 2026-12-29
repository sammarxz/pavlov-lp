export const reais = (v) => `R$\u00a0${Math.round(v).toLocaleString('pt-BR')}`;

export const numero = (v, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });

const plural = (um, varios) => (n) => `${n} ${n === 1 ? um : varios}`;

export const semanas = plural('semana', 'semanas');
export const meses = plural('mês', 'meses');
export const casas = plural('casa', 'casas');
