import { focaSemRolar, vaiParaSecao } from '../motor/navegacao.js';
import { secao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';

/* Links internos e placas da trilha levam a câmera até a seção. */
const segueLink = async (link, peloTeclado) => {
  const id = link.hash.slice(1);
  await vaiParaSecao(id);
  if (id === 'diagnostico' && peloTeclado) focaSemRolar($('#form input'));
};

document.addEventListener('click', (evento) => {
  const link = evento.target.closest('a[href^="#"]');
  if (link) {
    evento.preventDefault();
    segueLink(link, evento.detail === 0);
  }
  const placa = evento.target.closest('.trilha__placa[data-secao]');
  if (placa) vaiParaSecao(placa.dataset.secao);
});

/** Página aberta com #secao no endereço. */
export const segueEndereco = async () => {
  const id = location.hash.slice(1);
  if (!secao(id)) return;
  await document.fonts.ready;
  setTimeout(() => vaiParaSecao(id, 0.8), 150);
};
