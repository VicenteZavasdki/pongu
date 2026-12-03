import { defineConfig } from 'astro/config';
export default defineConfig({
  // Único sítio onde o domínio é definido.
  site: 'https://pongu.pages.dev',
  trailingSlash: 'always', // o Cloudflare Pages redireciona /x para /x/
  compressHTML: true, // mantém os espaços entre links (o Astro 7 removia-os)
  // A Content-Security-Policy não permite scripts dentro do HTML.
  vite: { build: { assetsInlineLimit: 0 } },
});
