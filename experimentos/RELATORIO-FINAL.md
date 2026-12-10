# Relatório final: até onde levar o Astro e a arquitetura da PONGU

Datas: 9 e 10 dez 2026 · Ramo: `ccr-a928c9d6-kudnqb` · **A produção (pongu.pt) não foi alterada.** Todas as variantes são pré-visualizações no Cloudflare Pages (`exp-*.pongu.pages.dev`).

---

## 1. Resumo em 8 linhas

1. **A stack atual fica.** Astro 7, TypeScript, CSS próprio, JS nativo, npm e Cloudflare Pages ganharam ou empataram em todos os testes.
2. **O maior problema real estava na produção e não na stack:** a página inicial e o contacto saltavam (CLS até 0,42) em redes lentas. Está corrigido em `exp-ficha`: CLS 0 em todas as corridas com rede lenta e ≤ 0,010 no Lighthouse.
3. **Fonte variável:** −19 KB por visita (**−29% de peso**). Não acelera o LCP.
4. **Speculation Rules (0 JS):** navegação entre páginas mais rápida: com rato 484 → 282 ms (−42%), com toque no telemóvel 491 → 374 ms (−24%). O prefetch do Astro não fez diferença.
5. **CSP gerada pelo Astro:** funciona nas 12 páginas com 0 violações, calcula sozinha os hashes dos scripts e estilos que o Astro gera e torna os estilos mais restritos. Os scripts `is:inline` continuam a precisar de `Astro.csp.insertScriptHash`; o build verifica isso e falha se faltar. Custa +1 KB de HTML por página.
6. **Svelte 5 e Solid 2:** 6 a 8× mais JS no formulário, sem ganho em LCP, CLS ou INP. Só poupam ~20% de linhas.
7. **O Rust já está no pipeline** (Rolldown, Oxc, Lightning CSS). Não há nada a acrescentar.
8. **Recomendação:** integrar `exp-final` (ficha + fonte + CSP do Astro + Speculation Rules) depois de rever o patch. Verificado sobre o `main` atual: o patch aplica, `npm ci`, `npm run build` e `npm test` passam.

**Duas descobertas fora do código (precisam de decisão tua no painel da Cloudflare):**
- **No pongu.pt, a Cloudflare injeta scripts que o teu código não tem:** `/.webmcp/bridge.js` (13,7 KB br) e um script de deteção de robôs (`/cdn-cgi/challenge-platform`). Esse script inline **viola a tua CSP**: há 2 violações por visita na produção. Por isso a produção transfere +15 KB do que a cópia do mesmo código em `pages.dev`.
- **As pré-visualizações têm a chave do Resend** (`RESEND_API_KEY` também em *preview*). Os 16 endereços `exp-*`/`ficha`/`final` estão públicos e o formulário deles pode enviar emails reais. Recomendo apagar as pré-visualizações no fim ou tirar a chave do ambiente *preview*.

---

## 2. Variantes publicadas

| Endereço | O que muda em relação à produção | Patch |
|---|---|---|
| `exp-atual` | nada (cópia da produção) | — |
| `exp-sem-mw` | sem `functions/_middleware.ts` | — |
| `exp-fonte` | fonte variável | `exp-fonte.patch` |
| `exp-ficha` | fonte + sem saltos (ficha, ordem do DOM, script do formulário) | `exp-ficha.patch` |
| `exp-fontsapi` | ficha (versão anterior) + Fonts API do Astro | `exp-fontsapi.patch` |
| `exp-csp` | ficha (versão anterior) + CSP do Astro | `exp-csp.patch` |
| `exp-prefetch` | ficha (versão anterior) + prefetch do Astro | `exp-prefetch.patch` |
| `exp-spec` | ficha (versão anterior) + Speculation Rules + transição CSS | `exp-spec.patch` |
| **`exp-final`** | **ficha + CSP do Astro + Speculation Rules + transição CSS** | **`exp-final.patch`** |
| `exp-editorial` | ficha + nova composição da página inicial | `exp-editorial.patch` |
| `exp-form-ts` / `-svelte` / `-solid` | o formulário em 3 tecnologias | `frameworks/` |
| `exp-svelte` | site de raiz em Bun + Svelte + Tailwind (6 páginas) | `prototipo-nativo/` |

"Versão anterior" quer dizer antes de corrigir a ordem do DOM na página inicial. Por engano, também ficaram publicados os aliases `ficha` e `final`, que são cópias de `exp-ficha` e `exp-final`.

---

## 3. Entrega pela Cloudflare (Fases 1 e 4)

- **Compressão:** o Brotli e o gzip são negociados bem (o browser recebe br). **O Zstandard não está ativo**, nem no pongu.pt nem em `*.pages.dev`. Para o ativar, cria-se uma *Compression Rule* na zona (plano Free). **Não lhe toquei** porque mexe na produção. O Brotli que a Cloudflare aplica na hora comprime ~1% pior do que o gzip.
- **Zona `pongu.pt` (leitura pela API):** plano Free; Brotli, HTTP/3, Early Hints, 0-RTT e Speed Brain ligados; sem minificação da Cloudflare (o Astro já minifica); `cache_level` agressivo. **Não existem regras de cache nem de compressão** (a API devolve o código 10003, "entrypoint ruleset não existe"; não é falta de permissão).
- **A produção não é igual ao código:** a Cloudflare acrescenta ao HTML 4 `<meta name="agent:…">`, o `/.webmcp/bridge.js` e um script inline de deteção de robôs, que viola a CSP (2 violações por visita, vistas no Chromium). A origem é uma funcionalidade da zona (Bot Management `enable_js: true` e a ponte de agentes), não o repositório.
- **HTML:** `cf-cache-status: DYNAMIC`. **Tirar a middleware não mudou o tempo** (TTFB 152 contra 182 ms medido de Lisboa, dentro do ruído). A hipótese foi rejeitada.
- **JS e CSS em `/_astro/`:** cache de 1 ano, `immutable`, HIT.

## 4. Pipeline de build (Fase 1 e 4)

| Peça | Versão | Tecnologia |
|---|---|---|
| Vite | 8.4.1 | JS (orquestra) |
| Rolldown | 1.3.4 | **Rust**: junta e divide o JS |
| Oxc | via Rolldown | **Rust**: TypeScript e minificação de JS |
| Lightning CSS | 1.33.0 | **Rust**: minifica o CSS (é o padrão: ativá-lo à mão dá o mesmo resultado byte a byte) |
| sharp | 0.35.6 | C: imagens |

- O esbuild já não existe no Vite 8 (`cssMinify: 'esbuild'` falha).
- Sem minificação de CSS o tamanho sobe de 12,8 para 14,9 KB br nas 3 páginas medidas.
- Sem source maps em produção. HTML comprimido em 4 linhas. Código partilhado dividido (`contacto.*.js`).
- Build: produção 2,0 s; `exp-final` 2,0 s (mediana de 5, mesma máquina).

## 5. Saltos de layout (CLS): o problema real

Medido com Playwright: 390×844, rede 150 ms / 1,6 Mbps, CPU 4× mais lento, sem cache, 5 corridas.

| Causa encontrada | Onde | Correção |
|---|---|---|
| O interruptor "Antes / Com a Pongu" começa `hidden` e o JS mostra-o, o que empurra a ficha | inicial | `visibility:hidden` em vez de `hidden`: guarda o lugar |
| O texto vem depois da ficha no HTML, mas aparece antes no telemóvel (`order:-1`). Com rede lenta a ficha é pintada primeiro e depois desce **424 px** | inicial | texto primeiro no HTML; no computador a ficha passa para a esquerda com `order`. **Compromisso:** no telemóvel a ordem do HTML passa a ser igual à visual (antes não era); no computador passa a ser diferente (a ficha aparece à esquerda mas vem depois no teclado e no leitor de ecrã) |
| O interruptor sem JS deixaria um espaço vazio de 51 px | inicial | `@media (scripting: none) { .seg { display:none } }` (Chrome 120+, Firefox 113+, Safari 17+). Sem `<noscript><style>`, que a CSP do Astro bloquearia |
| O script inline do formulário estava no fim do `<form>`. O browser pintava o formulário completo e depois o painel "O seu pedido" aparecia por cima, empurrando o formulário **170 px** | contacto | o mesmo script (mesmo hash) passa para o início do `<form>` |

| CLS (5 corridas) | Inicial | Contacto |
|---|---|---|
| Produção | 0,015 em todas, com picos de **0,288** | **0,097** em 3 a 4 de 5, com pico de **0,422** |
| `exp-ficha` / `exp-final` | **0 em todas** (Lighthouse: ≤ 0,010) | **0 em todas** |

O Lighthouse quase não apanhava isto: dá 0,098 numa corrida em cada 5. Foi preciso uma rede lenta real.

## 6. Funcionalidades do Astro

| Funcionalidade | Resultado | Decisão |
|---|---|---|
| **Fonte variável** (`@fontsource-variable`) | −19 KB de fontes, −29% de peso total; LCP igual | ✅ integrar |
| **Fonts API** (`fonts` + `<Font preload />`) | 1 ficheiro latin de 22 KB, reserva com `size-adjust` automático. LCP misto: −50 ms no Lighthouse, +60 ms com rede lenta. Precisa de rede no build | ⏸ opcional; sem ganho claro |
| **CSP do Astro** (`security.csp`) | 0 violações nas 12 páginas; hashes automáticos para o que o Astro gera; os scripts `is:inline` precisam de `Astro.csp.insertScriptHash`, e o `verificar-privado.mjs` passa a ler os hashes do `<meta>` de cada página (testado: um script novo sem hash faz falhar o build). Obrigou a tirar o único `style="…"` (menu) e o `<noscript><style>`. Deixa `style-src` sem `unsafe-inline`, mais seguro. +1,2 KB de HTML por página. O cabeçalho fica com `script-src 'self' 'unsafe-inline'` e a `<meta>` restringe (as duas políticas aplicam-se juntas) | ✅ integrar |
| **Prefetch do Astro** (`prefetchAll`, hover) | +1 KB br de JS; navegação **igual** (483 contra 495 ms). O HTML tem `max-age=0, must-revalidate`, por isso o prefetch volta a pedir a página | ❌ não usar |
| **Speculation Rules** (`<script type="speculationrules">`, moderate) | 0 JS; navegação com rato 484 → 282 ms, com toque 491 → 374 ms (no toque o browser tem menos tempo de aviso) | ✅ integrar |
| **View Transitions só em CSS** (`@view-transition`) | 0 JS; desligado com `prefers-reduced-motion` | ✅ (no `exp-final`) |
| `<ClientRouter />` (View Transitions com JS) | não testado: junta JS e um router a um site estático, quando a versão CSS já dá a transição | ❌ |
| **Content Collections** | o conteúdo são 43 linhas de TS com tipos (`as const`); uma coleção acrescenta esquema e pastas sem ganho | ❌ por agora; reavaliar se houver blog ou casos de estudo |
| **Astro Assets / `<Picture>`** | testado com uma imagem 1200×630: PNG 194 KB → **AVIF 12 KB** e WebP 22 KB, em 400/800/1200 px. O site hoje **não tem fotografias**. Componente pronto: `experimentos/imagens/Foto.astro` | ✅ usar quando houver fotos |

## 7. Frameworks no mesmo formulário (subagente, `FASE-FRAMEWORKS.md`)

Mesmo HTML e CSS, mesma CSP, envio sem JS, 5 corridas alternadas através da Cloudflare.

| | TS nativo | Svelte 5 | Solid 2.0.5 |
|---|---|---|---|
| JS (brotli) | **4,3 KB** | 25,0 KB | 35,5 KB |
| Hashes extra na CSP | 0 | +2 | +3 |
| LCP / CLS | 1001 ms / 0 | 923 ms / 0 | 962 ms / 0 |
| TBT | **39 ms** | 148 ms | 215 ms |
| INP (CPU 4×) | 88 ms | 80 ms | 80 ms |
| Total transferido | **70,9 KB** | 96,6 KB | 109,7 KB |
| Linhas | 393 | **306** | 316 |
| Build | **2,9 s** | 4,0 s | 3,4 s |

As 3 passam o teste funcional (11 verificações, 0 erros, 0 violações de CSP, POST sem JS → 303). **O TS nativo fica.** Se um dia for preciso uma framework, os dados favorecem um pouco a Svelte, pelo peso.

O Bun e o Tailwind (Fases 0 a 2, `RELATORIO-STACK.md`) não trouxeram ganho medível. O Tailwind obrigava a reescrever o CSS todo e o Bun não acelerou o build.

## 8. Segurança

- As variantes `exp-ficha`, `exp-csp`, `exp-fontsapi`, `exp-prefetch`, `exp-spec`, `exp-final` e `exp-form-*` passam o mesmo teste: o percurso completo do formulário, **0 violações de CSP** e 0 erros na consola. `exp-ficha` e `exp-final` foram testadas de novo depois da última publicação. O `exp-svelte` (site de raiz) não tem CSP e não envia sem JS.
- **Produção:** 2 violações de CSP por visita, causadas pelo script que a Cloudflare injeta (secção 3).
- **Pages Functions nas pré-visualizações:** o ambiente *preview* tem a `RESEND_API_KEY`. Qualquer `exp-*.pongu.pages.dev/api/contacto` público pode enviar emails reais (o campo-armadilha e o limite da Function continuam ativos).
- **Sem JS:** formulário completo, `method=post`, `action=/api/contacto`, 4 campos visíveis e o POST real devolve **303 → `/contacto/#enviado`**.
- Os POST de teste levaram o campo-armadilha (`website`) preenchido. A Function responde "ok" e **não envia email**.
- A CSP do Astro aplica a `<meta>` em todas as páginas. A `frame-ancestors` e o resto continuam no `_headers`, porque a `<meta>` não suporta `frame-ancestors`.
- A verificação do build (`verificar-privado.mjs`) continua ativa para NIF, nome completo e travessões. No `exp-final` a verificação de hashes passa a ser do Astro (`CSP_ASTRO=1`).

## 9. Design editorial (subagente, `DESIGN-EDITORIAL.md`)

- Proposta de "caderno de observação": composição diferente por secção (índice 2×2, fotografia larga, 4 colunas com filete, banda escura), grelha de 12 colunas, tokens de escala e camadas `@layer`, e um **guia de fotografia documental** com o que fotografar em restaurantes de Amarante, a luz, o enquadramento e a entrega dos ficheiros.
- Protótipo `exp-editorial`: 0 JS novo, CLS 0, LCP igual (532 contra 508 ms, dentro do ruído), +1 KB.
- **As fotografias são marcadores** à espera de fotos reais. Isto é uma decisão de design para tu avaliares nas capturas (`experimentos/editorial/`), não uma questão técnica.

## 10. Comparação final (mesma rede lenta, 5 corridas, mediana)

"Produção real" é o pongu.pt (com o que a Cloudflare injeta). "Código atual" é o `exp-atual`: o mesmo código do ramo, servido em `pages.dev`.

| | Produção real | Código atual | `exp-ficha` | **`exp-final`** | `exp-editorial` |
|---|---|---|---|---|---|
| LCP inicial | 512 ms | 524 ms | 508 ms | 508 ms | 532 ms |
| LCP contacto | 472 ms | 480 ms | 464 ms | **428 ms** | 452 ms |
| CLS inicial (5×) | 0,015 em todas | 0,015 em todas | **0** | **0** | **0** |
| CLS contacto (5×) | 0,098 ×3 | 0,098 ×1 | **0** | **0** | **0** |
| Transferido, inicial | 76,7 KB | 61,9 KB | 43,8 KB | **44,9 KB** | 44,6 KB |
| Transferido, contacto | 80,7 KB | 66,0 KB | 48,0 KB | **48,9 KB** | 48,0 KB |
| Navegação, rato | 619 ms | 484 ms | 483 ms | **282 ms** | — |
| Navegação, toque (390 px) | 643 ms | 491 ms | — | **374 ms** | — |
| INP no formulário (CPU 4×) | 64 ms | 56 ms | — | 64 ms | — |
| Violações de CSP | **2** | 0 | 0 | 0 | 0 |
| JS próprio inicial | 3,9 KB (+13,7 injetado) | 3,9 KB | 3,9 KB | 3,9 KB | 3,9 KB |
| Lighthouse (Perf. / Acessibilidade) | — | 100/100 | 99–100/100 | — | — |
| Build | — | 2,0 s | — | 2,0 s | — |
| `npm test` | — | ✅ | — | ✅ | — |

O INP é igual nas três (56 a 64 ms; o limite "bom" é 200).

## 11. O que recomendo, por ordem

1. **Integrar `exp-final.patch` na produção:** fonte variável, correções de CLS, CSP do Astro, Speculation Rules e transição CSS.
   Critérios para considerar a integração bem-sucedida (5 corridas, rede lenta): CLS = 0 em todas, peso ≤ 50 KB por página, navegação ≤ 350 ms, 0 violações de CSP, POST sem JS → 303, `npm test` e `npm run build` a passar.
2. **Painel da Cloudflare (precisa da tua autorização):**
   - Decidir se queres a ponte de agentes (`bridge.js`, 13,7 KB) e o script de deteção de robôs. São eles que violam a CSP e pesam mais 15 KB.
   - Ativar o Zstandard com uma Compression Rule.
   - Tirar a `RESEND_API_KEY` do ambiente *preview*, ou apagar as pré-visualizações `exp-*`.
3. **Fotografias:** quando houver fotos reais, usar `Foto.astro` (AVIF/WebP) e seguir o guia em `DESIGN-EDITORIAL.md`.
4. **Design editorial:** decidir com base nas capturas. Se avançar, fazer página a página, com capturas antes e depois.
5. **Não fazer:** migrar para Svelte, Solid, Tailwind ou Bun; usar o prefetch do Astro ou o `<ClientRouter />`; usar Content Collections; acrescentar Rust próprio; usar a Fonts API sem um ganho que se meça.

## 12. Limitações (não omitidas)

- Tudo foi medido numa só máquina e numa só rede (casa, Lisboa). Não há dados de campo (CrUX/RUM): o site tem pouco tráfego.
- O INP é de laboratório: Chromium, um percurso. Não testei Safari nem Firefox, nem leitor de ecrã.
- No headless, as Speculation Rules não chegaram a pré-renderizar (0/5). O ganho medido vem do pré-carregamento. Num Chrome normal o ganho pode ser maior. O Safari e o Firefox ignoram-nas: aí o site fica como hoje.
- Os patches `exp-ficha` e `exp-final` passaram a incluir o `package-lock.json`, para `npm ci` funcionar depois de os aplicar.
- O primeiro Lighthouse da Fase 4 apanhou a `exp-ficha` a meio de uma republicação. Por isso a comparação final foi repetida com rede lenta.
- `exp-csp`, `exp-fontsapi`, `exp-prefetch` e `exp-spec` usam a versão anterior da `exp-ficha`. O `exp-final` usa a versão corrigida.
- Os aliases `ficha` e `final` ficaram publicados por engano: são cópias de pré-visualização e não afetam a produção.

## 13. Ficheiros

`experimentos/`: `FASE-1.md`, `FASE-2.md`, `FASE-3.md`, `FASE-FRAMEWORKS.md`, `DESIGN-EDITORIAL.md`, `RELATORIO-FINAL.md` (este), `*.patch`, `frameworks/`, `editorial/`, `imagens/Foto.astro`. Na raiz: `RELATORIO-STACK.md`, `prototipo/` e `prototipo-nativo/`.
