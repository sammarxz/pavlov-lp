import { choveMoedas } from '../componentes/festa.js';
import { SETA } from '../componentes/seta.js';
import { tocaSom } from '../componentes/som.js';
import { spriteDe } from '../componentes/sprite.js';
import { CAMINHOS } from '../dados/cadastro.js';
import { registraSecao } from '../motor/secoes.js';
import { $, $$, reanima, repete, soltaFoco } from '../utils/dom.js';

registraSecao('ativacao', { folga: 300 });

/* ---------- o cachorro que aponta: só a cobrança primeiro o deixa feliz ---------- */
const cao = $('.cao-aponta');
const feliz = spriteDe('.cao-aponta__feliz');
const bravo = spriteDe('.cao-aponta__bravo');

const estaBravo = () => cao.classList.contains('is-bravo');

const aponta = () => {
  reanima(cao, 'is-apontando');
  feliz.toca('3-10 12-13', 14);
};

const mudaHumor = (ficaBravo) => {
  if (estaBravo() === ficaBravo) return;
  cao.classList.toggle('is-bravo', ficaBravo);
  if (ficaBravo) bravo.toca('1 3-8', 14);
};

cao.addEventListener('click', (evento) => {
  if (caminho === 'cobranca') aponta();
  else mudaHumor(true);
  tocaSom('latido');
  soltaFoco(evento);
});

/* ---------- simulador dos dois caminhos ---------- */
const simulador = $('#sim-ativacao');
const progresso = $('#caminhos-progresso');
const corpo = $('#caminhos-corpo');

let caminho = 'cadastro';
let etapa = 0;

const etapas = () => CAMINHOS[caminho];
const concluiu = () => etapa >= etapas().length;

const campo = ([rotulo, valor]) =>
  `<label class="caminhos__campo">${rotulo}<b class="caminhos__valor">${valor}</b></label>`;

const telaDaEtapa = ({ titulo, campos }) => {
  const total = etapas().length;
  return `
    <div class="anima-entrada">
      <small class="caminhos__etapa">Etapa ${etapa + 1} de ${total}</small>
      <h3 class="caminhos__titulo">${titulo}</h3>
      <div class="caminhos__campos">${campos.map(campo).join('')}</div>
      <div class="caminhos__acoes">
        <button class="btn btn--primario" data-acao="continua">${etapa === total - 1 ? 'Ver prévia da cobrança' : 'Continuar'} ${SETA}</button>
      </div>
    </div>`;
};

const telaFinal = () => {
  const curto = caminho === 'cobranca';
  return `
    <div class="anima-entrada">
      <small class="caminhos__etapa">✓ Prévia da cobrança</small>
      <h3 class="caminhos__titulo">Projeto de marca · R$ 850</h3>
      <p><b>Prévia pronta em ${curto ? '1 etapa' : '7 etapas'}</b><br>Para enviar o link, valide os dados da empresa.</p>
      <div class="caminhos__acoes">
        <button class="btn btn--primario" data-acao="troca">${curto ? 'Ver cadastro primeiro' : 'Testar o caminho curto'} ${SETA}</button>
        <button class="link" data-acao="reinicia">Reiniciar</button>
      </div>
    </div>`;
};

const desenha = () => {
  progresso.innerHTML = repete(
    etapas().length,
    (i) => `<i class="caminhos__parte${i <= etapa ? ' is-feita' : ''}"></i>`,
  );
  for (const aba of $$('[data-modo]', simulador)) {
    aba.setAttribute('aria-pressed', aba.dataset.modo === caminho);
  }
  corpo.innerHTML = concluiu() ? telaFinal() : telaDaEtapa(etapas()[etapa]);
};

const segue = (novoCaminho) => {
  caminho = novoCaminho;
  etapa = 0;
  /* voltar ao caminho comprido irrita o cachorro */
  mudaHumor(caminho !== 'cobranca');
};

const ACOES = {
  continua() {
    etapa++;
    if (!concluiu()) return;
    tocaSom('vitoria');
    choveMoedas(corpo, 10);
  },
  troca: () => segue(caminho === 'cobranca' ? 'cadastro' : 'cobranca'),
  reinicia() {
    etapa = 0;
  },
};

simulador.addEventListener('click', (evento) => {
  const { modo, acao } = evento.target.closest('button')?.dataset ?? {};
  if (modo) segue(modo);
  else if (acao) ACOES[acao]();
  else return;
  if (!estaBravo()) aponta();
  if (!concluiu()) tocaSom('clique');
  desenha();
  /* pelo teclado, o foco continua no botão da etapa seguinte */
  if (acao && evento.detail === 0) $('button', corpo).focus();
});

desenha();
