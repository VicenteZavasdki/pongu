import type { APIRoute } from 'astro';
import { email } from '../data/contacto';
import { frase, passosDetalhe, areas, faq, publico } from '../data/conteudo';
export const GET: APIRoute = ({ site }) => new Response(
`# Pongu

> ${frase}

## Onde intervém
${areas.map((a) => `### ${a.t}\n${a.c.map((x) => `- ${x}`).join('\n')}\nObjetivo: ${a.r}`).join('\n\n')}

São áreas onde a Pongu pode trabalhar, não serviços testados com resultados comprovados. A página Projetos distingue o que é real de demonstrações conceptuais.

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
- [Perfil da Empresa no Google](${new URL('/perfil-google/', site)})
- [Menu digital e código QR](${new URL('/menu-digital/', site)})
- [Projetos](${new URL('/projetos/', site)}): trabalhos de clientes (ainda nenhum publicado) e demonstrações conceptuais com um restaurante fictício: [menu digital](${new URL('/projetos/menu-digital/', site)}), [website](${new URL('/projetos/website-restaurante/', site)}), [organização de pedidos](${new URL('/projetos/organizacao-pedidos/', site)}), [processo de atendimento](${new URL('/projetos/processo-atendimento/', site)})
- [Sobre](${new URL('/sobre/', site)})
- [Contacto](${new URL('/contacto/', site)})
- [Termos e informação legal](${new URL('/termos/', site)})
- [Privacidade](${new URL('/privacidade/', site)})
- [Cookies](${new URL('/cookies/', site)})
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
