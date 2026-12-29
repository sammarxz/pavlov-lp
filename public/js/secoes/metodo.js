import { tocaSom } from '../componentes/som.js';
import { rolagemPara } from '../motor/camera.js';
import { estado } from '../motor/estado.js';
import { vaiAte } from '../motor/navegacao.js';
import { registraSecao, secao } from '../motor/secoes.js';
import { $, $$ } from '../utils/dom.js';
import { mistura, suaviza, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { transforma } from '../utils/pintura.js';

/* A maquininha imprime o recibo: a rolagem puxa o papel, linha por linha, e no fim sobra uma pausa para ler. */
const LINHAS = 9;
const FIM_DA_IMPRESSAO = 0.82;
const PAPEL_JA_VISIVEL = 0.1;

const recibo = $('#recibo');
const motivo = $('#motivo');

registraSecao('metodo', {
  fixa: { faixa: [52, 858], foco: ['#metodo h2', '.maquina__fenda'], dura: 1200, chegada: 0.88 },
  folga: -10,

  quadro(progresso) {
    const puxado = movimentoReduzido
      ? 1
      : mistura(PAPEL_JA_VISIVEL, 1, trecho(progresso, 0, FIM_DA_IMPRESSAO));
    const linha = puxado * LINHAS;
    const impresso = puxado >= 1 ? 1 : (Math.floor(linha) + suaviza(linha % 1)) / LINHAS;
    transforma(recibo, `translateY(${((1 - impresso) * 102).toFixed(2)}%)`);
    recibo.inert = puxado < 0.9;
  },
});

/* respondeu à pergunta do recibo: a página segue para as etapas */
let espera;
for (const opcao of $$('[name=motivo]')) {
  opcao.addEventListener('change', () => {
    motivo.classList.add('is-destacado');
    tocaSom('mesa');
    clearTimeout(espera);
    espera = setTimeout(() => {
      vaiAte(rolagemPara(secao('etapas').caixa.y + (estado.estreito ? -20 : 120)), 1.8);
    }, 1300);
  });
}
