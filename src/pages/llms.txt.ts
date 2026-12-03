import type { APIRoute } from 'astro';
import { email, responsavel } from '../data/contacto';
import { frase, passos, dores, faq, publico } from '../data/conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> ${frase}

## Problemas que ouvimos
${dores.map((d) => `- ${d}`).join('\n')}

## Para quem
${publico}

## Como trabalha
${passos.map(([t, d]) => `- ${t}: ${d}`).join('\n')}

## Perguntas frequentes
${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Contacto
- Responsável: ${responsavel}
- Email: ${email}
- Zona: Amarante, Porto e Vila Real; também à distância

## Páginas
- [Início e contacto](${site})
- [Termos e informação legal](${new URL('/termos/', site)})
- [Privacidade](${new URL('/privacidade/', site)})
- [Cookies](${new URL('/cookies/', site)})
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
