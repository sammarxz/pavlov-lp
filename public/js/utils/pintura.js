/* Escritas no DOM que só acontecem quando o valor muda. São chamadas a cada quadro. */
const ultimos = new WeakMap();

const mudou = (el, chave, valor) => {
  if (!ultimos.has(el)) ultimos.set(el, {});
  const valores = ultimos.get(el);
  if (valores[chave] === valor) return false;
  valores[chave] = valor;
  return true;
};

export const transforma = (el, valor) => {
  if (mudou(el, 'transform', valor)) el.style.transform = valor;
};

export const alterna = (el, classe, ligada) => {
  if (mudou(el, `.${classe}`, ligada)) el.classList.toggle(classe, ligada);
};

export const escreve = (el, texto) => {
  if (mudou(el, 'texto', texto)) el.textContent = texto;
};
