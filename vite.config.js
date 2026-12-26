import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built site works from any sub-path
// (GitHub Pages project sites, a folder on shared hosting, etc.).
export default defineConfig({
  plugins: [react()],
  base: './',
});
