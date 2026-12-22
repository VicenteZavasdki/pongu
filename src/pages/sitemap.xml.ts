import type { APIRoute } from 'astro';
import { indice } from '../data/indice';
// Sem <lastmod>: a data do build em todas as páginas seria falsa, e o Google ignora datas em que não confia.
export const GET: APIRoute = ({ site }) => new Response(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indice.map(([p]) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
