import { defineConfig } from 'vite';

export default defineConfig({
  // Serve the repo's existing assets/ folder directly, so nothing is duplicated.
  publicDir: '../assets',
  // Relative paths, so the built dist/ folder works from any URL or folder.
  base: './',
  server: { port: 5173 },
});
