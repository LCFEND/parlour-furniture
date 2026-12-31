import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Relative paths work under any GitHub Pages folder.
  plugins: [react()],
  worker: { format: 'es' },
  test: { include: ['tests/**/*.test.js'] },
});
