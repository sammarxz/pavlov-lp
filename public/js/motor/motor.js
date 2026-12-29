import { $ } from '../utils/dom.js';
import { avisa } from '../utils/eventos.js';
import { limita, mistura, trecho } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { alterna } from '../utils/pintura.js';
import { movePeao } from '../tabuleiro/peao.js';
import { montaRota } from '../tabuleiro/rota.js';
import { montaTrilha } from '../tabuleiro/trilha.js';
import { cameraEm, fimDaRolagem, fixaDe, montaFixas } from './camera.js';
import { estado } from './estado.js';
import { ajustaMundo, alturaDoMundo, medeParado, posicao } from './medida.js';
import { leRolagem } from './navegacao.js';
import { secoes } from './secoes.js';

/* A rolagem nativa conta a história: dela saem a altura da câmera, o progresso das cenas e o lugar do peão. */
const LIMITE_ESTREITO = 900;
const AO_REDOR = 420;

const palco = $('#palco');
const camera = $('#camera');
const mundo = $('#mundo');

/* ---------- montagem ---------- */
const medeJanela = () => {
  const largura = document.documentElement.clientWidth;
  const altura = palco.clientHeight || innerHeight;
  const estreito = largura < LIMITE_ESTREITO;
  const larguraMundo = estreito ? 430 : 1440;
  const proporcao = largura / larguraMundo;
  const escala = estreito
    ? Math.min(proporcao, Math.max(altura / 690, 0.86))
    : Math.min(proporcao, Math.max(altura / 770, proporcao * 0.78));
  Object.assign(estado, {
    estreito,
    escala,
    larguraMundo,
    larguraJanela: largura,
    alturaJanela: altura,
    alturaVista: altura / escala,
  });
};

const aplicaEscala = () => {
  const { estreito, escala, larguraMundo, larguraJanela, alturaVista } = estado;
  document.documentElement.classList.toggle('is-estreito', estreito);
  camera.style.width = `${larguraMundo * escala}px`;
  camera.style.marginLeft = `${(larguraJanela - larguraMundo * escala) / 2}px`;
  mundo.style.setProperty('--vh', Math.round(alturaVista));
  ajustaMundo(larguraMundo, escala);
  for (const seletor of ['#menu', '#painel-som']) {
    $(seletor).style.zoom = estreito ? '' : limita(escala, 0.86, 1.35);
  }
};

const monta = () => {
  medeJanela();
  aplicaEscala();
  medeParado(() => {
    avisa('mede');
    estado.alturaMundo = alturaDoMundo();
    for (const secao of secoes) secao.caixa = posicao(secao.el);
    montaTrilha();
    montaFixas();
  });
  estado.fim = fimDaRolagem();
  $('#rolagem').style.height = `${estado.fim * estado.escala + estado.alturaJanela}px`;
  montaRota();
  estado.pronto = true;
  estado.redesenha = true;
  avisa('monta');
};

/** Monta de novo sem perder o lugar da página. */
const remonta = () => {
  const lugar = estado.pronto ? scrollY / (estado.fim * estado.escala || 1) : 0;
  monta();
  if (lugar > 0.002) scrollTo(0, lugar * estado.fim * estado.escala);
  estado.rolagem = leRolagem();
};

/* ---------- quadro a quadro ---------- */
let ultimo = 0;

const andaRolagem = (dt) => {
  const alvo = leRolagem();
  const antes = estado.rolagem;
  const chegou = movimentoReduzido || Math.abs(alvo - antes) < 0.15;
  estado.rolagem = chegou ? alvo : antes + (alvo - antes) * (1 - Math.exp(-dt * 10));
  estado.velocidade = mistura(estado.velocidade, (estado.rolagem - antes) / dt, 0.15);
  return estado.rolagem !== antes;
};

const progressoDe = ({ id, caixa }) => {
  if (movimentoReduzido) return 1;
  const fixa = fixaDe(id);
  if (fixa) return trecho(estado.rolagem, fixa.de, fixa.ate);
  return trecho(estado.camera + estado.alturaVista, caixa.y, caixa.y + caixa.h);
};

const desenhaSecao = (secao, tempo) => {
  const { el, caixa } = secao;
  const { camera: topo, alturaVista } = estado;
  secao.visivel = caixa.y < topo + alturaVista + AO_REDOR && caixa.y + caixa.h > topo - AO_REDOR;
  alterna(el, 'is-longe', !secao.visivel);
  if (secao.visivel) secao.quadro?.(progressoDe(secao), tempo);
};

const quadro = (t) => {
  requestAnimationFrame(quadro);
  if (!estado.pronto) return;
  const dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016);
  ultimo = t;

  const andou = andaRolagem(dt);
  const viva = secoes.some((s) => s.viva && s.visivel);
  if (!andou && !estado.redesenha && !viva && Math.abs(estado.velocidade) < 1) return;
  estado.redesenha = false;

  estado.camera = cameraEm(estado.rolagem);
  camera.style.transform = `translate3d(0,${(-estado.camera * estado.escala).toFixed(2)}px,0)`;
  movePeao();
  for (const secao of secoes) desenhaSecao(secao, { t, dt, camera: estado.camera });
  avisa('quadro');
};

/* ---------- partida ---------- */
/* No celular, a barra do navegador que some e volta não conta como mudança de tamanho */
const mudouDeTamanho = () => {
  const mesmaLargura = document.documentElement.clientWidth === estado.larguraJanela;
  return !(estado.estreito && mesmaLargura && Math.abs(innerHeight - estado.alturaJanela) < 130);
};

export const iniciaMotor = () => {
  let espera;
  addEventListener('resize', () => {
    if (!mudouDeTamanho()) return;
    clearTimeout(espera);
    espera = setTimeout(remonta, 120);
  });
  remonta();
  document.fonts.ready.then(remonta);
  requestAnimationFrame(quadro);
};
