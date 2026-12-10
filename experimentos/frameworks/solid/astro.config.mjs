import { defineConfig } from 'astro/config';
import solidJs from '@astrojs/solid-js';
export default defineConfig({
  // Único sítio onde o domínio é definido.
  site: 'https://pongu.pt',
  integrations: [solidJs()],
  trailingSlash: 'always', // o Cloudflare Pages redireciona /x para /x/
  compressHTML: true, // mantém os espaços entre links (o Astro 7 removia-os)
  build: { inlineStylesheets: 'always' }, // o CSS é pequeno: vai no HTML e não bloqueia o início
  // A Content-Security-Policy não permite scripts dentro do HTML.
  vite: { build: { assetsInlineLimit: 0 } },
});
