import { tocaSom } from '../componentes/som.js';
import { em } from '../utils/eventos.js';

/* O que se ouve quando o peão passa por cada peça */
em('casa', () => tocaSom('casa'));
em('evento', () => tocaSom('evento'));
em('icone', () => tocaSom('moeda'));
em('placa', () => tocaSom('mesa'));
