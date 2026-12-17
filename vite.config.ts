import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/CyberSkills/',
  build: { rollupOptions: { input: { main: 'index.html', program: 'program/index.html', privacy: 'legal/privacy.html', offer: 'legal/offer.html' } } },
});
