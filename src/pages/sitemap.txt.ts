import type { APIRoute } from 'astro';
import { indice } from '../data/indice';
export const GET: APIRoute = ({ site }) => new Response(indice.map(([p]) => `${new URL(p, site)}\n`).join(''), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
