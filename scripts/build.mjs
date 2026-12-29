/* Monta a pasta de publicação: copia public/ para dist/ e embute o CSS e o JavaScript na página. */
import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';

const ORIGEM = 'public';
const DESTINO = 'dist';
/* O que não é copiado: css e js vão dentro da página, e .surge é um controle local do Surge */
const FORA = ['css', 'js', '.surge'];

const ESTILO = '<link rel="stylesheet" href="css/main.css" />';
const SCRIPT = '<script type="module" src="js/main.js" blocking="render"></script>';

const entraNaCopia = (caminho) => !FORA.includes(relative(ORIGEM, caminho).split(sep)[0]);

/** Junta e reduz os arquivos sem gravar no disco. */
const junta = async () => {
  const { outputFiles } = await build({
    entryPoints: [`${ORIGEM}/css/main.css`, `${ORIGEM}/js/main.js`],
    outdir: DESTINO,
    entryNames: '[name]',
    assetNames: 'fonts/[name]',
    loader: { '.woff2': 'file' },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
  });
  const texto = (nome) => outputFiles.find(({ path }) => path.endsWith(nome)).text.trim();
  return { css: texto('main.css'), js: texto('main.js') };
};

const troca = (pagina, marca, novo) => {
  if (!pagina.includes(marca)) throw new Error(`Não achei no index.html: ${marca}`);
  return pagina.replace(marca, () => novo);
};

const { css, js } = await junta();
let pagina = await readFile(`${ORIGEM}/index.html`, 'utf8');
pagina = troca(pagina, ESTILO, `<style>${css}</style>`);
pagina = troca(pagina, SCRIPT, `<script type="module" blocking="render">${js}</script>`);

await rm(DESTINO, { recursive: true, force: true });
await cp(ORIGEM, DESTINO, { recursive: true, filter: entraNaCopia });
await writeFile(`${DESTINO}/index.html`, pagina);
console.log(`dist/index.html: ${Math.round(Buffer.byteLength(pagina) / 1024)} KB`);
