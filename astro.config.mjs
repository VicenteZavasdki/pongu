import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
// Escreve-se em px (design/medidas.md) e sai em rem: acima de 1920px a página cresce com o ecrã (ver html em global.css).
// Ficam de fora os url() e os @property, que não aceitam rem; os @media não são declarações.
const pxParaRem = {
  postcssPlugin: 'px-para-rem',
  Declaration(d) {
    if (!d.value.includes('px') || d.parent.name === 'property') return;
    const v = d.value.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|(?<![\w#-])(-?\d*\.?\d+)px\b/g, (t, n) => (n === undefined || +n === 0 ? t : `${+(n / 16).toFixed(5)}rem`));
    if (v !== d.value) d.value = v;
  },
};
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
  vite: { build: { assetsInlineLimit: 0 }, css: { postcss: { plugins: [pxParaRem] } } },
});
