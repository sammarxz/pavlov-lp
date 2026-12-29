import { soltaConfete } from '../componentes/festa.js';
import { Formulario } from '../componentes/formulario.js';
import { tocaSom } from '../componentes/som.js';
import { PERGUNTAS } from '../dados/formulario.js';
import { estado } from '../motor/estado.js';
import { registraSecao } from '../motor/secoes.js';
import { $ } from '../utils/dom.js';
import { em } from '../utils/eventos.js';
import { limita } from '../utils/matematica.js';

const portal = $('#portal');

const comemora = () => {
  soltaConfete(portal);
  tocaSom('vitoria');
};

const secaoDiagnostico = registraSecao('diagnostico', {
  /* centraliza a seção quando ela é maior que a tela */
  folga: ({ h }) => limita((h - estado.alturaVista) / 2, 0, 200),
});

new Formulario($('#form'), PERGUNTAS, { aoConcluir: comemora });

/* festa na chegada de quem veio rolando; quem veio pelo menu só vê o formulário */
let chegou = false;
em('quadro', () => {
  const naChegada = estado.camera > secaoDiagnostico.caixa.y - estado.alturaVista * 0.12;
  if (naChegada && !chegou && !estado.viajando) comemora();
  chegou = naChegada;
});
