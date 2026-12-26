import type { APIRoute } from 'astro';
import { email, mensagem, whatsappTexto } from '../data/contacto';
import { indice } from '../data/indice';
import { frase, passos, areas, faq, publico } from '../data/conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> ${frase}

## Onde intervém
${areas.map((a) => `### ${a.t}\n${a.c.map((x) => `- ${x}`).join('\n')}\nObjetivo: ${a.r}`).join('\n\n')}

São áreas onde a Pongu pode trabalhar, não serviços testados com resultados comprovados. A página Projetos distingue o que é real de demonstrações conceptuais.

## Para quem
${publico}

## Como trabalha
${passos.map(([t, d], i) => `${i + 1}. ${t} ${d}`).join('\n')}

## Perguntas frequentes
${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}

## Contacto
- Email: ${email}
- WhatsApp: [${whatsappTexto}](${mensagem})
- Zona: Amarante, Porto e Vila Real, Portugal
- Desde: 2026
- Primeira conversa: gratuita

## Páginas
${indice.map(([p, n, d]) => `- [${n}](${new URL(p, site)}): ${d}`).join('\n')}

## Texto completo
- [llms-full.txt](${new URL('/llms-full.txt', site)}): o texto de todas as páginas, menos as legais
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
