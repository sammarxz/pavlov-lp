import { limita, mistura } from './matematica.js';

/** Linha de pontos percorrida pela distância `s` desde o começo. */
export class Curva {
  constructor(pontos) {
    this.pontos = pontos;
    this.distancias = [0];
    for (let i = 1; i < pontos.length; i++) {
      const [xa, ya] = pontos[i - 1];
      const [xb, yb] = pontos[i];
      this.distancias.push(this.distancias[i - 1] + Math.hypot(xb - xa, yb - ya));
    }
    this.comprimento = this.distancias.at(-1);
  }

  /** Ponto e direção na distância `s`: [x, y, dx, dy], com a direção em vetor unitário. */
  em(s) {
    const d = this.distancias;
    const alvo = limita(s, 0, this.comprimento);
    let i = 0;
    let j = d.length - 1;
    while (j - i > 1) {
      const meio = (i + j) >> 1;
      if (d[meio] <= alvo) i = meio;
      else j = meio;
    }
    const [xa, ya] = this.pontos[i];
    const [xb, yb] = this.pontos[j];
    const t = (alvo - d[i]) / (d[j] - d[i] || 1);
    const tamanho = Math.hypot(xb - xa, yb - ya) || 1;
    return [mistura(xa, xb, t), mistura(ya, yb, t), (xb - xa) / tamanho, (yb - ya) / tamanho];
  }

  /** Lugar da linha mais próximo de (x, y): [distância desde o começo, afastamento]. */
  maisPerto(x, y) {
    let menor = Infinity;
    let s = 0;
    for (let i = 1; i < this.pontos.length; i++) {
      const [xa, ya] = this.pontos[i - 1];
      const [xb, yb] = this.pontos[i];
      const dx = xb - xa;
      const dy = yb - ya;
      const t = limita(((x - xa) * dx + (y - ya) * dy) / (dx * dx + dy * dy || 1));
      const afastamento = Math.hypot(xa + dx * t - x, ya + dy * t - y);
      if (afastamento < menor) {
        menor = afastamento;
        s = mistura(this.distancias[i - 1], this.distancias[i], t);
      }
    }
    return [s, menor];
  }
}
