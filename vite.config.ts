import { defineConfig } from 'vite';

export default defineConfig({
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
