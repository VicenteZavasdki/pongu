import type { APIRoute } from 'astro';
import { email } from '../data/contacto';
import { frase, passos, perguntas, faq, publico, historia } from '../data/conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> ${frase}

## Perguntas que faço
${perguntas.map((d) => `- ${d}`).join('\n')}

## Para quem
${publico}

## Quem faz
${historia}

## Como trabalha
${passos.map(([t, d]) => `- ${t}: ${d}`).join('\n')}

## Perguntas frequentes
${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Contacto
- Email: ${email}
- Zona: Amarante, Porto e Vila Real

## Páginas
- [Início e contacto](${site})
- [Termos e informação legal](${new URL('/termos/', site)})
- [Privacidade](${new URL('/privacidade/', site)})
- [Cookies](${new URL('/cookies/', site)})
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
