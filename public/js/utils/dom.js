export const $ = (seletor, raiz = document) => raiz.querySelector(seletor);

export const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];

/** Repete `n` vezes um trecho de HTML. */
export const repete = (n, molde) => Array.from({ length: n }, (_, i) => molde(i)).join('');

/** Recomeça do zero a animação CSS ligada a uma classe. */
export const reanima = (el, classe) => {
  el.classList.remove(classe);
  void el.getBoundingClientRect();
  el.classList.add(classe);
};

/** Clique de mouse não deixa a moldura de foco em volta do desenho; o teclado deixa. */
export const soltaFoco = (evento) => {
  if (evento.detail) evento.currentTarget.blur();
};

export const escapa = (texto) => String(texto).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
