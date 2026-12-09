import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  site: 'https://pongu.pt',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  integrations: [svelte()],
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
