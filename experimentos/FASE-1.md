# Fase 1: entrega real pela Cloudflare e pipeline de build

Data: 10 dez 2026. Medido a partir do contentor da sessão (servidor da Cloudflare em Washington, `cf-ray …-IAD`), **não a partir de Portugal**. Ferramenta: curl, HTTP/2, 7 corridas por URL, mediana.

## 1. Compressão (produção, https://pongu.pt)
| Pedido `Accept-Encoding` | `/` (38,9 KB) | `/contacto/` (47,6 KB) | JS do formulário (8,5 KB) |
|---|---|---|---|
| `zstd` | **sem compressão**, 38,9 KB | sem compressão, 47,6 KB | sem compressão |
| `br` | br, 9,3 KB | br, 10,9 KB | br, 3,3 KB |
| `gzip` | gzip, 9,2 KB | gzip, 10,9 KB | gzip, 3,3 KB |
| `zstd, br, gzip` (como o Chrome) | br, 9,3 KB | br, 10,9 KB | br, 3,3 KB |
| `identity` | sem compressão | sem compressão | sem compressão |

- **O Zstandard não está ativo.** Um cliente que só aceite zstd recebe o ficheiro sem compressão. Ativa-se no painel da Cloudflare (Compression Rules), não no código.
- A negociação e o fallback funcionam: o browser recebe br.
- **O Brotli da Cloudflare comprime pior do que o gzip** (9,33 KB contra 9,22 KB). É compressão feita na hora, com nível baixo.

## 2. Cache
| Recurso | `cf-cache-status` | Cache-Control | TTFB (mediana de 7) |
|---|---|---|---|
| `/` | **DYNAMIC** | max-age=0 | 246 ms |
| `/contacto/` | **DYNAMIC** | max-age=0 | 306 ms |
| `/_astro/*.js` | HIT | 1 ano, immutable | 144 ms |
| `/brand/*.svg` | MISS | (por omissão) | 183 ms |

- **Todas as páginas HTML passam pela Function `functions/_middleware.ts`**, a que responde em Markdown aos agentes. Por isso não ficam em cache na borda e chegam ~100–160 ms mais tarde do que um ficheiro em cache.
- Hipótese ainda por provar: sem a middleware, ou com ela limitada a pedidos `Accept: text/markdown`, o HTML ficaria mais rápido. Para provar, é preciso publicar uma pré-visualização sem ela e comparar (precisa de chave da Cloudflare).

## 3. Pipeline de build (o que já existe)
| Peça | Versão | Tecnologia | Papel |
|---|---|---|---|
| Vite | 8.4.1 | JS | orquestra |
| Rolldown | 1.3.4 | **Rust** | junta e divide o JS (substitui o esbuild + Rollup) |
| Oxc (`@oxc-project`) | via Rolldown | **Rust** | transforma TypeScript e minifica o JS |
| Lightning CSS | 1.33.0 | **Rust** | processa CSS |
| sharp | 0.35.6 | C (libvips) | imagens (instalado, sem uso: o site não usa `astro:assets`) |

- O JS já sai minificado, o HTML comprimido (`compressHTML`), sem source maps em produção.
- A divisão de código já acontece: `contacto.2IFyy5ge.js` é partilhado entre o formulário e o WebMCP.
- **Conclusão: o Rust já faz o trabalho pesado. Não há razão para juntar Rust próprio.**

## 4. Pré-visualizações na Cloudflare (medido do PC do Vicente, servidor de Lisboa `cf-ray …-LIS`)
Medido a 10 dez 2026: 1 pedido de aquecimento e depois 9 corridas por URL, com `Accept-Encoding: br, gzip`. Valores em mediana.

| Cenário | `/` TTFB (mediana, intervalo) | `/contacto/` TTFB | Tamanho de `/` |
|---|---|---|---|
| Produção `pongu.pt` (com a middleware) | 189 ms (158–359) | 172 ms (155–190) | 9,3 KB br |
| `exp-atual.pongu.pages.dev` (igual à produção) | 152 ms (144–267) | 156 ms (144–180) | 8,6 KB br |
| `exp-sem-mw.pongu.pages.dev` (sem `_middleware.ts`) | 182 ms (132–237) | 154 ms (133–237) | 8,6 KB br |

- **Tirar a middleware não trouxe ganho mensurável** (diferença dentro do ruído). A hipótese da secção 2 fica **rejeitada**: a middleware não é o que atrasa o HTML.
- Os endereços `*.pages.dev` não enviam `cf-cache-status`. Para comparar a cache a sério, é preciso uma pré-visualização num subdomínio do pongu.pt.
- O tamanho difere entre `pongu.pt` e `pages.dev` (9,3 contra 8,6 KB). É provável que a zona `pongu.pt` tenha regras próprias (Brotli feito na hora, cabeçalhos). Fica por confirmar no painel.
- Limites desta medição: só mede o TTFB a partir de uma ligação, sem browser. Ainda falta medir LCP, INP e CLS no browser.
