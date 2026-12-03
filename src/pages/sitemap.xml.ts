import type { APIRoute } from 'astro';
const paginas = ['/', '/privacidade/', '/termos/', '/cookies/'];
export const GET: APIRoute = ({ site }) => new Response(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
