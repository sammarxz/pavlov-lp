/* Monta a pasta de publicação: copia public/ para dist/ e junta o CSS e o JavaScript em um arquivo cada. */
import { cp, rm } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';

const ORIGEM = 'public';
const DESTINO = 'dist';
/* O que não é copiado: css e js saem do esbuild, e .surge é um controle local do Surge */
const FORA = ['css', 'js', '.surge'];

const entraNaCopia = (caminho) => !FORA.includes(relative(ORIGEM, caminho).split(sep)[0]);

await rm(DESTINO, { recursive: true, force: true });
await cp(ORIGEM, DESTINO, { recursive: true, filter: entraNaCopia });

await build({
  entryPoints: { 'css/main': `${ORIGEM}/css/main.css`, 'js/main': `${ORIGEM}/js/main.js` },
  outdir: DESTINO,
  bundle: true,
  minify: true,
  format: 'esm',
  loader: { '.woff2': 'file' },
  assetNames: 'fonts/[name]',
  logLevel: 'info',
});
