import { animaGotas, atualizaBalde } from '../componentes/balde.js';
import { ajustaPremissas, premissas, projecao } from '../modelos/receita.js';
import { registraSecao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { numero, reais } from '../utils/formato.js';

const CONTROLES = [
  { chave: 'churn', entrada: $('#c-churn'), saida: $('#o-churn'), casas: 1 },
  { chave: 'reducao', entrada: $('#c-red'), saida: $('#o-red'), casas: 1 },
  { chave: 'conversaoNova', entrada: $('#c-conv'), saida: $('#o-conv'), casas: 2 },
];
const conversao = $('#c-conv');
const total = $('#o-total');

const atualiza = () => {
  /* os limites vêm antes do valor: o navegador corta o que estiver fora deles */
  conversao.min = premissas.conversaoAtual;
  conversao.max = premissas.conversaoAtual * 2;
  for (const { chave, entrada, saida, casas } of CONTROLES) {
    entrada.value = premissas[chave];
    saida.textContent = `${numero(premissas[chave], casas)}%`;
  }
  total.textContent = reais(projecao.ganho);
};

for (const { chave, entrada } of CONTROLES) {
  entrada.addEventListener('input', () => ajustaPremissas({ [chave]: entrada.valueAsNumber }));
}
em('receita', atualiza);
atualiza();
atualizaBalde();

registraSecao('calculadora', {
  viva: true,
  folga: 175,
  quadro: (_, { dt }) => animaGotas(dt),
});
