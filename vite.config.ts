import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { defaultSiteLanguage, sectorIds, sectorMetadata, sectorPath } from './src/sectorPages';

const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default defineConfig({
  plugins: [react(), {
    name: 'sector-html-pages',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const main = bundle['index.html'];
        if (!main || main.type !== 'asset' || typeof main.source !== 'string') {
          this.error('Missing built HTML for the sector pages');
        }
        for (const id of sectorIds) {
          if (id === 'home') continue;
          const { title, description, canonical } = sectorMetadata(id, defaultSiteLanguage);
          const html = main.source
            .replace(/<title>[^<]*<\/title>/, '<title>' + escapeAttribute(title) + '</title>')
            .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="' + escapeAttribute(description) + '" />')
            .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + canonical + '" />');
          this.emitFile({ type: 'asset', fileName: sectorPath(id) + 'index.html', source: html });
        }
      },
    },
  }],
  base: '/CyberSkills/',
  build: { rollupOptions: { input: { main: 'index.html', privacy: 'legal/privacy.html', offer: 'legal/offer.html' } } },
});
