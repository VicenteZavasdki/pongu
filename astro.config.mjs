import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
export default defineConfig({
  // Único sítio onde o domínio é definido.
  integrations: [svelte()],
  devToolbar: { enabled: false },
  site: 'https://pongu.pt',
  trailingSlash: 'always', // o Cloudflare Pages redireciona /x para /x/
  compressHTML: true, // mantém os espaços entre links (o Astro 7 removia-os)
  build: { inlineStylesheets: 'always' }, // o CSS é pequeno: vai no HTML e não bloqueia o início
  // A Content-Security-Policy não permite scripts dentro do HTML.
  // CSP gerada pelo Astro: hashes dos scripts e estilos calculados no build (meta em cada página).
  security: { csp: { directives: ["default-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"] } },
  vite: { build: { assetsInlineLimit: 0 } },
});
