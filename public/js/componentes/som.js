import { SONS } from '../dados/sons.js';
import { $ } from '../utils/dom.js';

/* O som começa desligado: o botão do canto ou um toque num sino liga. */
const ESPERA_AO_LIGAR = 1500;
const ATRASO_ACEITO = 600;

const botao = $('#som');
/* decodifica os arquivos antes de existir um contexto de áudio, para o sino sair na hora */
const decodificador = new OfflineAudioContext(1, 1, 44100);
let audio = null;
let ligado = false;
let ligouEm = -Infinity;

class Efeito {
  #opcoes;
  #carga = null;
  #vozes = new Set();
  #ultimo = -Infinity;

  constructor(nome, opcoes) {
    this.endereco = `sounds/${nome}.mp3`;
    this.buffer = null;
    this.#opcoes = { de: 0, folga: 40, vozes: 4, ...opcoes };
  }

  carrega() {
    this.#carga ??= this.#baixa().catch((erro) => {
      this.#carga = null;
      console.warn('Som não carregou:', erro);
    });
    return this.#carga;
  }

  async #baixa() {
    const resposta = await fetch(this.endereco);
    if (!resposta.ok) throw new Error(`${resposta.status} em ${this.endereco}`);
    this.buffer = await decodificador.decodeAudioData(await resposta.arrayBuffer());
  }

  async toca(forca) {
    const agora = performance.now();
    if (agora - this.#ultimo < this.#opcoes.folga) return;
    this.#ultimo = agora;
    if (!this.buffer) {
      await this.carrega();
      /* baixou tarde demais: melhor ficar em silêncio */
      if (performance.now() - agora > ATRASO_ACEITO) return;
    }
    if (ligado && this.buffer) this.#emite(this.#opcoes.volume * forca);
  }

  #emite(volume) {
    const { de, ate, vozes, varia } = this.#opcoes;
    const inicio = audio.currentTime;
    const duracao = (ate ?? this.buffer.duration) - de;
    const fonte = audio.createBufferSource();
    const ganho = audio.createGain();
    const silencia = (quando, em) => {
      ganho.gain.cancelScheduledValues(quando);
      ganho.gain.setValueAtTime(volume, quando);
      ganho.gain.linearRampToValueAtTime(0, quando + em);
    };
    const voz = {
      para: () => {
        silencia(audio.currentTime, 0.06);
        fonte.stop(audio.currentTime + 0.07);
        this.#vozes.delete(voz);
      },
    };
    fonte.buffer = this.buffer;
    if (varia) fonte.playbackRate.value = 1 + (Math.random() * 2 - 1) * varia;
    ganho.gain.value = volume;
    if (ate) silencia(inicio + duracao - 0.08, 0.08);
    fonte.connect(ganho).connect(audio.destination);
    fonte.onended = () => this.#vozes.delete(voz);
    fonte.start(inicio, de, duracao);
    this.#vozes.add(voz);
    if (this.#vozes.size > vozes) this.#vozes.values().next().value.para();
  }

  silencia() {
    for (const voz of [...this.#vozes]) voz.para();
  }
}

const efeitos = Object.fromEntries(
  Object.entries(SONS).map(([nome, opcoes]) => [nome, new Efeito(nome, opcoes)]),
);

const defineSom = (ativo) => {
  ligado = ativo;
  if (ativo) {
    ligouEm = performance.now();
    audio ??= new AudioContext();
    audio.resume();
  } else {
    Object.values(efeitos).forEach((efeito) => efeito.silencia());
  }
  botao.setAttribute('aria-pressed', ativo);
};

/** Só funciona dentro de um clique: o navegador não deixa ligar o som fora disso. */
export const ligaSom = () => {
  if (!ligado || audio.state !== 'running') defineSom(true);
};

/** `forca` vai de 0 a 1, para batidas mais fracas. */
export const tocaSom = (nome, forca = 1) => {
  if (!ligado) return;
  /* recém-ligado, o áudio ainda pode estar acordando: a batida entra na fila em vez de se perder */
  if (audio.state !== 'running' && performance.now() - ligouEm > ESPERA_AO_LIGAR) return;
  efeitos[nome].toca(forca);
};

botao.addEventListener('click', () => {
  defineSom(!ligado);
  tocaSom('sino');
});

addEventListener('load', async () => {
  await efeitos.sino.carrega();
  Object.values(efeitos).forEach((efeito) => efeito.carrega());
});
