import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from GitHub Pages at https://ingenite.github.io/simmer-of-the-wild/.
// The dev server stays at the root so http://127.0.0.1:5173 keeps working.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/simmer-of-the-wild/' : '/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 },
}));
