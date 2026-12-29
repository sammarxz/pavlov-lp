import { $$ } from '../utils/dom.js';

/* Cada seção guarda onde está (caixa), se está por perto (visivel) e o que o arquivo dela registrou:
   quadro(progresso, { t, dt, camera })   desenha a cena; o progresso vai de 0 a 1
   fixa        { faixa, foco, dura }: a câmera para na cena. faixa é o trecho enquadrado na tela larga, em
               unidades da seção; foco são os elementos enquadrados na estreita; dura é a rolagem gasta
   viva        a cena se mexe sozinha, mesmo sem rolagem
   semTrilha   o tabuleiro não passa por ela
   folga       respiro acima do conteúdo quando o menu leva até ela */
export const secoes = $$('.l-secao').map((el) => ({
  id: el.id,
  el,
  tema: el.dataset.tema,
  caixa: null,
  visivel: undefined,
}));

const porId = new Map(secoes.map((s) => [s.id, s]));

export const secao = (id) => porId.get(id);

export const registraSecao = (id, opcoes) => Object.assign(secao(id), opcoes);

/** Seção que ocupa a altura `y` do mundo. */
export const secaoEm = (y) => secoes.find(({ caixa }) => y >= caixa.y && y < caixa.y + caixa.h);
