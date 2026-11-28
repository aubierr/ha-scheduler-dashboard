import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** Démo en ligne (GitHub Pages) : la page index.html avec de fausses données, en chemins relatifs. */
export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist-demo',
    emptyOutDir: true,
  },
});
