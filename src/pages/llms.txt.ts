import type { APIRoute } from 'astro';
import { email } from '../data/contacto';
import { frase, passosDetalhe, intervir, faq, publico } from '../data/conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> ${frase}

## Onde intervém
${intervir.map((d) => `- ${d}`).join('\n')}

## Para quem
${publico}

## Como trabalha
${passosDetalhe.map(([t, d]) => `- ${t}: ${d}`).join('\n')}

## Perguntas frequentes
${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Contacto
- Email: ${email}
- Zona: Amarante, Porto e Vila Real

## Páginas
- [Início](${site})
- [O que fazemos](${new URL('/o-que-fazemos/', site)})
- [Como trabalhamos](${new URL('/como-trabalhamos/', site)})
- [Restauração](${new URL('/restauracao/', site)})
- [Projetos](${new URL('/projetos/', site)})
- [Sobre](${new URL('/sobre/', site)})
- [Contacto](${new URL('/contacto/', site)})
- [Termos e informação legal](${new URL('/termos/', site)})
- [Privacidade](${new URL('/privacidade/', site)})
- [Cookies](${new URL('/cookies/', site)})
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
