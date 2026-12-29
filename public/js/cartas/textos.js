import { registraCarta } from '../componentes/modal.js';
import { CARTAS, DEPOIMENTOS } from '../dados/textos.js';

for (const [nome, carta] of Object.entries(CARTAS)) registraCarta(nome, carta);

const fala = ({ tempo, texto }) =>
  `<div class="fala"><time class="fala__tempo">${tempo}</time><p>“${texto}”</p></div>`;

for (const [nome, { titulo, cor, falas }] of Object.entries(DEPOIMENTOS)) {
  registraCarta(`depoimento-${nome}`, {
    titulo,
    cor,
    largura: '680px',
    html: `<div class="video-vago">O vídeo do depoimento entra aqui.</div>${falas.map(fala).join('')}`,
  });
}
