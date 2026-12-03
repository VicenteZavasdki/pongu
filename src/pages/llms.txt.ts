import type { APIRoute } from 'astro';
import { email, responsavel } from '../contacto';
import { passos, faq, publico } from '../conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> Pongu é um "olheiro empresarial" em Amarante, Portugal. Observa empresas de serviços profissionais (B2B), encontra onde perdem tempo ou clientes e ajuda a resolver.

## Para quem
${publico}

## Como trabalha
${passos.map(([t, d]) => `- ${t}: ${d}`).join('\n')}

## Perguntas frequentes
${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Contacto
- Responsável: ${responsavel}
- Email: ${email}
- Zona: Amarante, Porto e Tâmega e Sousa; também à distância

## Páginas
- Início e contacto: ${site}
- Termos e informação legal: ${new URL('/termos/', site)}
- Privacidade: ${new URL('/privacidade/', site)}
- Cookies: ${new URL('/cookies/', site)}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
