import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'ha-scheduler-dashboard.js',
    },
    target: 'es2022',
    // Le fichier compilé est servi par l'intégration. Ne pas vider le dossier : rien d'autre n'y est écrit.
    outDir: 'custom_components/scheduler_dashboard/frontend',
    emptyOutDir: true,
  },
});
