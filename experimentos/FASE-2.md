# Fase 2: medição no browser, atual vs. Svelte, através da Cloudflare

Data: 10 dez 2026. Ferramenta: Lighthouse 13.8.0 (perfil telemóvel, rede simulada), Chromium 1255 headless, no PC do Vicente (Lisboa).
Endereços: `exp-atual.pongu.pages.dev` e `exp-svelte.pongu.pages.dev`. 5 corridas válidas por página; mostra-se a mediana.
Na página de contacto atual, 2 corridas falharam sem dados e foram repetidas.

| Página | Variante | Perf. | LCP | TBT | CLS mediana (pior) | Total | JS | Fontes |
|---|---|---|---|---|---|---|---|---|
| `/` | atual | 99 | 1097 ms | 102 ms | 0 (0,027) | 65,5 KB | 3,9 KB | 41,6 KB |
| `/` | svelte | 99 | **873 ms** | 118 ms | 0 (0) | 71,2 KB | 25,3 KB | **22,3 KB** |
| `/contacto/` | atual | 99 | 955 ms | **19 ms** | 0 (**0,098**) | 68,9 KB | 6,4 KB | 40,5 KB |
| `/contacto/` | svelte | 96 | **869 ms** | 236 ms | 0 (0) | 74,7 KB | 29,8 KB | 22,3 KB |

SEO 69 em todas: as pré-visualizações `*.pages.dev` enviam `x-robots-tag: noindex`. Não conta para a comparação. Acessibilidade: 100 em todas.

## Leitura
1. **O LCP mais rápido do Svelte não vem do Svelte. Vem da fonte.** O protótipo usa a Space Grotesk *variável* (1 ficheiro, 22 KB). O site atual carrega 3 ficheiros fixos (400, 500 e 600; 41 KB). Isto é independente da framework: pode ser aplicado ao site atual.
2. **O site atual tem um salto de layout intermitente.** Aparece em 1–2 de cada 5 corridas: 0,098 no formulário, 0,027 na inicial. O mais provável é a troca da fonte e o modo passo-a-passo do formulário. Fica por provar na Fase 3.
3. **O Svelte custa 4–6× mais JS** e mais trabalho no arranque (TBT 236 ms contra 19 ms no contacto). INP não foi medido (Lighthouse em modo navegação não o mede); o TBT serve só de indicador.
4. **As variantes não são equivalentes.** O `exp-svelte` não tem CSP, não envia o formulário sem JS e tem 6 páginas em vez de 12. Isto cumpre a regra de "mesmas funcionalidades e CSP" **só para o `exp-atual`**.

## Próxima fase (hipótese a testar)
`exp-fonte`: o site atual com `@fontsource-variable/space-grotesk` e mais nada.
Sucesso se, em 5 corridas: LCP mediano ≤ 900 ms nas duas páginas, CLS = 0 em todas as corridas, e JS sem alterações.
