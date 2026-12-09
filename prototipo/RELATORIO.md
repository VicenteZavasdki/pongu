# Protótipo: Bun + Astro + Svelte 5 + Tailwind 4 vs. site atual

Data: 9 dez 2026. Mesma máquina, mesmo conteúdo, mesmo browser (Chromium 1243, headless).
Lighthouse 13.8.0, perfil telemóvel por omissão, servidor local (`serve`), 3 corridas cada. Sem rede real nem CDN.

## O que foi feito
- `prototipo/` é uma cópia do site. Mudou: Bun em vez de npm, Tailwind 4 adicionado,
  formulário de contacto (`contacto.ts` + `contacto-painel.ts` + `<style>` da página) reescrito
  como **um componente Svelte 5 com Tailwind** (`src/components/Contacto.svelte`), carregado com `client:load`.
- O resto das páginas ficou igual (já eram Astro estático).
- Mantido: passos, validação, "Não sei" exclusivo, painel lateral, editar a partir do resumo, Enter avança,
  mensagens de erro do servidor, regresso sem JS, `prefers-reduced-motion`.

## Resultados (página /contacto/)
| Medida | Atual | Protótipo |
|---|---|---|
| JS carregado | 10,8 KB (4,9 KB gzip) | 70,8 KB (28,0 KB gzip) — **5,8×** |
| CSS (inline) | 27,2 KB (5,8 KB gzip) | 34,9 KB (8,3 KB gzip) |
| HTML | 45,9 KB (10,1 KB gzip) | 70,4 KB (15,3 KB gzip) |
| Total transferido (Lighthouse) | 68,4 KB | 98,7 KB |
| Lighthouse Performance | 100 | 100 (81 na 1.ª versão, CLS 0,42) |
| Accessibility / SEO / Best practices | 100/100/100 | 100/100/100 |
| FCP / LCP | 0,6–0,7 s | 0,8 s |
| TBT | 0–70 ms | 0 ms |
| CLS | 0 | 0 (depois de corrigido) |
| Página inicial: CSS | 23,2 KB | 42,2 KB (Tailwind entra em todas as páginas) |
| Build (3×) | 0,77–1,05 s | 1,08–1,24 s |
| Instalar dependências | — | 4,6 s (bun) |
| node_modules | 159 pastas, 163 MB | 174 pastas, 222 MB |
| Dependências diretas | 2 | 6 |
| Código do formulário | 508 linhas, 30,0 KB | 344 linhas, 22,7 KB |

Teste funcional (Playwright, 390×844): o mesmo percurso nas duas versões — erro sem nome, "Não sei" exclusivo,
telefone inválido, resumo, editar nome e voltar ao resumo, envio. **Resultado e dados enviados idênticos. 0 erros na consola.**
Sem JS: as duas mostram o formulário completo.

## Problemas encontrados no protótipo
1. **Segurança (CSP):** as ilhas do Astro metem 2 scripts dentro do HTML. O build parou no `verificar-privado.mjs`.
   Foi preciso juntar 2 hashes ao `_headers`. Esses hashes podem mudar quando se atualiza o Astro: o formulário pode deixar de funcionar sem avisar.
2. **Salto ao carregar (CLS 0,42):** a primeira versão Svelte mostrava todos os passos antes de o JS carregar. A correção
   precisou de um truque com `<noscript>` e classes especiais. No site atual, isto já estava resolvido com 1 linha de script.
3. **Tailwind + CSS atual:** o reset do Tailwind (preflight) mexe nos estilos existentes. Há pequenas diferenças de espaçamento (ver `comparacao-resumo.png`).
4. **Bun e Cloudflare Pages:** não fiz deploy (não há acesso à conta). O build com Bun funcionou aqui. No Cloudflare não foi testado.

## Limitações
Servidor local, sem latência real nem compressão Brotli. Lighthouse mede o carregamento, não o uso do formulário.
Só o formulário foi migrado; as outras páginas não eram interativas.
