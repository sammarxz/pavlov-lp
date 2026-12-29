import { $ } from '../utils/dom.js';
import { aceleraEFreia, limita, mistura } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { rolagemNaTrilha, trilhaNaRolagem, inicioDaRota } from '../tabuleiro/rota.js';
import { trilha } from '../tabuleiro/trilha.js';
import { fixaDe, rolagemPara } from './camera.js';
import { estado } from './estado.js';
import { posicao } from './medida.js';
import { secao } from './secoes.js';

const palco = $('#palco');
let viagem = 0;

export const leRolagem = () => scrollY / estado.escala;

const rolaPara = (rolagem) => scrollTo(0, rolagem * estado.escala);

/** Rola quadro a quadro até o fim do tempo ou até a pessoa assumir a rolagem. */
const viaja = (duracao, rolagemEm) => {
  cancelAnimationFrame(viagem);
  const inicio = performance.now();
  estado.viajando = true;
  return new Promise((chegou) => {
    const passo = (t) => {
      const decorrido = limita(t - inicio, 0, duracao);
      rolaPara(rolagemEm(decorrido));
      if (decorrido < duracao && estado.viajando) {
        viagem = requestAnimationFrame(passo);
        return;
      }
      estado.viajando = false;
      chegou();
    };
    viagem = requestAnimationFrame(passo);
  });
};

export const vaiAte = (rolagem, segundos) => {
  const de = leRolagem();
  const ate = limita(rolagem, 0, estado.fim);
  if (movimentoReduzido) {
    rolaPara(ate);
    return Promise.resolve();
  }
  const duracao = (segundos ?? limita(Math.abs(ate - de) / 5200, 0.7, 3.4)) * 1000;
  return viaja(duracao, (ms) => mistura(de, ate, aceleraEFreia(ms / duracao)));
};

const rolagemDaSecao = (id) => {
  if (id === 'inicio') return 0;
  if (id === 'rodape') return estado.fim;
  const { caixa, fixa, folga = 0 } = secao(id);
  const parada = fixaDe(id);
  if (parada && fixa.chegada) return mistura(parada.de, parada.ate, fixa.chegada);
  const respiro = typeof folga === 'function' ? folga(caixa) : folga;
  return rolagemPara(caixa.y + (estado.estreito ? 0 : respiro));
};

export const vaiParaSecao = (id, segundos) => vaiAte(rolagemDaSecao(id), segundos);

const paradaAtual = () => {
  if (estado.rolagem < inicioDaRota()) return 0;
  const s = trilhaNaRolagem(estado.rolagem);
  const { paradas } = trilha;
  return paradas.reduce((perto, p, i) => (Math.abs(p - s) < Math.abs(paradas[perto] - s) ? i : perto), 0);
};

/** O peão pula `n` casas, uma por uma, e a rolagem acompanha. */
export const avancaCasas = async (n) => {
  const { paradas } = trilha;
  const de = paradaAtual();
  const ate = Math.min(paradas.length - 1, de + n);
  if (estado.rolagem < inicioDaRota()) await vaiAte(inicioDaRota(), 0.5);
  if (movimentoReduzido) return vaiAte(rolagemNaTrilha(paradas[ate]));
  if (ate === de) return undefined;

  /* casa a casa é rápido; passo longo demora mais */
  const pontos = [trilhaNaRolagem(leRolagem()), ...paradas.slice(de + 1, ate + 1)];
  const fins = [0];
  for (let i = 1; i < pontos.length; i++) {
    const rolagem = rolagemNaTrilha(pontos[i]) - rolagemNaTrilha(pontos[i - 1]);
    fins.push(fins[i - 1] + limita(rolagem * 1.1, 430, 1900));
  }
  return viaja(fins.at(-1), (ms) => {
    const i = Math.max(
      1,
      fins.findIndex((fim) => ms <= fim),
    );
    return rolagemNaTrilha(mistura(pontos[i - 1], pontos[i], (ms - fins[i - 1]) / (fins[i] - fins[i - 1])));
  });
};

/* ---------- quem manda na rolagem é a pessoa ---------- */
const interrompe = () => {
  estado.viajando = false;
};
for (const evento of ['wheel', 'touchstart', 'keydown']) {
  addEventListener(evento, interrompe, { passive: true });
}

/* ---------- foco ---------- */
let ignoraFoco = false;

/** Foca sem levar a câmera até o elemento. */
export const focaSemRolar = (el) => {
  ignoraFoco = true;
  el?.focus({ preventScroll: true });
  ignoraFoco = false;
};

/* O navegador tenta rolar o palco até o elemento focado, mas quem anda é a câmera */
const prendePalco = () => palco.scrollTo(0, 0);
palco.addEventListener('scroll', prendePalco);

palco.addEventListener('focusin', ({ target }) => {
  prendePalco();
  if (ignoraFoco || !target.matches(':focus-visible')) return;
  const { top, bottom } = target.getBoundingClientRect();
  if (top < 90 || bottom > innerHeight - 20) {
    vaiAte(rolagemPara(posicao(target).y - estado.alturaVista * 0.4), 0.5);
  }
});
