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
    // En mode bibliothèque, Vite laisse les espaces et les commentaires d'un module ES : on demande la minification complète.
    rolldownOptions: { output: { minify: true } },
    // Le fichier compilé est servi par l'intégration. Le dossier est vidé à chaque compilation : il ne contient que ce fichier.
    outDir: 'custom_components/scheduler_dashboard/frontend',
    emptyOutDir: true,
  },
});
