import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Electron loads the production UI through file://, so assets must use relative paths.
export default defineConfig({
  base: './',
  plugins: [react()],
});
