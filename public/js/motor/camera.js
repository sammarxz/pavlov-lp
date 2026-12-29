import { $$ } from '../utils/dom.js';
import { limita } from '../utils/matematica.js';
import { movimentoReduzido } from '../utils/movimento.js';
import { estado } from './estado.js';
import { posicao } from './medida.js';
import { secoes } from './secoes.js';

/* A câmera desce com a rolagem e para nas cenas fixas, que gastam rolagem sem sair do lugar. */
const MARGEM_DO_FOCO = 14;
const ENTRE_FIXAS = 20;
const DURACAO_ESTREITA = 0.72;

const limiteDaCamera = () => estado.alturaMundo - estado.alturaVista;

const trechoEnquadrado = ({ caixa, fixa }) => {
  if (!estado.estreito) return fixa.faixa.map((y) => caixa.y + y);
  const focos = fixa.foco.flatMap((seletor) => $$(seletor)).map(posicao);
  return [
    Math.min(...focos.map((f) => f.y)) - MARGEM_DO_FOCO,
    Math.max(...focos.map((f) => f.y + f.h)) + MARGEM_DO_FOCO,
  ];
};

const alturaDaCena = (secao) => {
  if (secao.fixa.noTopo) return 0;
  const [de, ate] = trechoEnquadrado(secao);
  const vista = estado.alturaVista;
  if (ate - de <= vista) return (de + ate) / 2 - vista / 2;
  return secao.fixa.peloFundo && !estado.estreito ? ate - vista : de - 6;
};

export const montaFixas = () => {
  estado.fixas = [];
  if (movimentoReduzido) return;
  let gasto = 0;
  for (const secao of secoes.filter((s) => s.fixa)) {
    const anterior = estado.fixas.at(-1);
    const camera = Math.max(
      limita(alturaDaCena(secao), 0, limiteDaCamera()),
      anterior ? anterior.camera + ENTRE_FIXAS : 0,
    );
    const dura = secao.fixa.dura * (estado.estreito ? DURACAO_ESTREITA : 1);
    const de = camera + gasto;
    estado.fixas.push({ id: secao.id, camera, dura, de, ate: de + dura });
    gasto += dura;
  }
};

export const fixaDe = (id) => estado.fixas.find((f) => f.id === id);

export const fimDaRolagem = () => limiteDaCamera() + estado.fixas.reduce((total, f) => total + f.dura, 0);

export const cameraEm = (rolagem) => {
  let gasto = 0;
  for (const fixa of estado.fixas) {
    if (rolagem <= fixa.de) break;
    if (rolagem < fixa.ate) return fixa.camera;
    gasto += fixa.dura;
  }
  return limita(rolagem - gasto, 0, limiteDaCamera());
};

const gastoAte = (passou) => estado.fixas.reduce((total, f) => total + (passou(f) ? f.dura : 0), 0);

/** Primeira rolagem em que a câmera chega à altura `y`. */
export const chegadaEm = (y) => y + gastoAte((f) => f.camera < y - 0.5);

/** Última rolagem em que a câmera ainda está na altura `y`. */
export const saidaDe = (y) => y + gastoAte((f) => f.camera <= y + 0.5);

/** Rolagem que põe a altura `y` no topo da tela. */
export const rolagemPara = (y) => chegadaEm(limita(y, 0, limiteDaCamera()));
