import type { APIRoute } from 'astro';
const paginas = ['/', '/o-que-fazemos/', '/como-trabalhamos/', '/restauracao/', '/perfil-google/', '/menu-digital/', '/projetos/', '/projetos/menu-digital/', '/projetos/website-restaurante/', '/projetos/organizacao-pedidos/', '/projetos/processo-atendimento/', '/sobre/', '/contacto/', '/privacidade/', '/termos/', '/cookies/'];
const hoje = new Date().toISOString().slice(0, 10);
export const GET: APIRoute = ({ site }) => new Response(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `  <url><loc>${new URL(p, site)}</loc><lastmod>${hoje}</lastmod></url>`).join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
