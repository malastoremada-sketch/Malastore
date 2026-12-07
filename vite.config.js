import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le chemin relatif permet le déploiement sur GitHub Pages,
// y compris dans un dépôt dont l'URL contient /nom-du-depot/.
export default defineConfig({
  plugins: [react()],
  base: './'
});
