import { focaSemRolar } from '../motor/navegacao.js';
import { $, escapa, repete } from '../utils/dom.js';
import { SETA } from './seta.js';
import { tocaSom } from './som.js';

/* Formulário de uma pergunta por etapa. Por enquanto só simula o envio: nada sai do navegador. */
const CAMPOS = {
  texto: ({ campo, rotulo, exemplo }, valor) => `
    <label class="ficha__rotulo" for="f-${campo}">${rotulo}</label>
    <input class="ficha__entrada" type="text" inputmode="url" autocomplete="url" id="f-${campo}" placeholder="${exemplo}" value="${escapa(valor)}">`,

  area: ({ campo, rotulo, exemplo }, valor) => `
    <label class="ficha__rotulo" for="f-${campo}">${rotulo}</label>
    <textarea class="ficha__entrada ficha__entrada--area" id="f-${campo}" placeholder="${exemplo}">${escapa(valor)}</textarea>`,

  opcoes: ({ campo, rotulo, opcoes }, valor) => `
    <fieldset>
      <legend class="ficha__rotulo">${rotulo}</legend>
      ${opcoes
        .map(
          (opcao) =>
            `<label class="ficha__opcao"><input class="ficha__radio" type="radio" name="${campo}" value="${opcao}" ${valor === opcao ? 'checked' : ''}>${opcao}</label>`,
        )
        .join('')}
    </fieldset>`,
};

export class Formulario {
  #form;
  #perguntas;
  #aoConcluir;
  #etapa = 0;
  #respostas = {};

  constructor(form, perguntas, { aoConcluir }) {
    this.#form = form;
    this.#perguntas = perguntas;
    this.#aoConcluir = aoConcluir;
    form.addEventListener('input', ({ target }) => this.#responde(target.value));
    form.addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#continua();
    });
    form.addEventListener('click', ({ target }) => {
      const acao = target.closest('[data-acao]')?.dataset.acao;
      if (acao === 'volta') this.#vaiPara(this.#etapa - 1);
      if (acao === 'recomeca') this.#recomeca();
    });
    this.#desenha();
  }

  get #pergunta() {
    return this.#perguntas[this.#etapa];
  }

  get #podeAgendar() {
    return this.#perguntas.every(({ campo, barra }) => !barra || this.#respostas[campo] !== barra);
  }

  #responde(valor) {
    if (!this.#pergunta) return;
    this.#respostas[this.#pergunta.campo] = valor;
    this.#mostraErro('');
  }

  #continua() {
    if (!this.#pergunta) return;
    const { campo, tipo } = this.#pergunta;
    if (!this.#respostas[campo]?.trim()) {
      this.#mostraErro(tipo === 'opcoes' ? 'Escolha uma opção.' : 'Preencha pra continuar.');
      tocaSom('erro');
      return;
    }
    this.#vaiPara(this.#etapa + 1);
    if (this.#pergunta) tocaSom('clique');
    else this.#aoConcluir();
  }

  #recomeca() {
    this.#respostas = {};
    this.#vaiPara(0);
  }

  #vaiPara(etapa) {
    this.#etapa = etapa;
    this.#desenha();
    focaSemRolar($('input:checked', this.#form) ?? $('input, textarea, [tabindex]', this.#form));
  }

  #mostraErro(mensagem) {
    $('.ficha__erro', this.#form).textContent = mensagem;
  }

  #desenha() {
    this.#form.innerHTML = this.#cabecalho() + (this.#pergunta ? this.#corpo() : this.#fim());
  }

  #cabecalho() {
    const total = this.#perguntas.length;
    const partes = repete(total, (i) => `<i class="ficha__parte${i <= this.#etapa ? ' is-feita' : ''}"></i>`);
    return `
      <h3 class="ficha__titulo titulo">Traga o número que está tirando seu sono.</h3>
      <div class="ficha__progresso" role="img" aria-label="Etapa ${Math.min(this.#etapa + 1, total)} de ${total}">${partes}</div>`;
  }

  #corpo() {
    const pergunta = this.#pergunta;
    const ultima = this.#etapa === this.#perguntas.length - 1;
    const voltar = `<button type="button" class="ficha__voltar" data-acao="volta" aria-label="Voltar uma etapa">←</button>`;
    return `
      <div class="ficha__campo anima-entrada">
        ${CAMPOS[pergunta.tipo](pergunta, this.#respostas[pergunta.campo] ?? '')}
        <p class="ficha__erro" role="alert"></p>
      </div>
      <div class="ficha__acoes">
        ${this.#etapa ? voltar : ''}
        <button class="btn btn--primario">${ultima ? 'Ir pro calendário' : 'Continuar'} ${SETA}</button>
      </div>
      <small class="ficha__nota">Sem compromisso de contratação.</small>`;
  }

  #fim() {
    const mensagem = this.#podeAgendar
      ? 'Simulação concluída. Agora você escolheria um horário no calendário.'
      : 'Simulação concluída. A Pavlov avaliaria seu caso antes de agendar.';
    return `
      <div class="ficha__campo anima-entrada">
        <p class="texto texto--20 u-forte" tabindex="-1">${mensagem}</p><br>
        <p>Este protótipo só simula o agendamento. Seus dados ficam no navegador.</p>
      </div>
      <button type="button" class="ficha__voltar ficha__voltar--largo" data-acao="recomeca">Volte ao início</button>`;
  }
}
