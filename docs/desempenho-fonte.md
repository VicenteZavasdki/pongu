# Desempenho da fonte (issue #63)

A `novo-design` troca a Space Grotesk (22 KB) pela Mona Sans variável (158 KB). Medimos se isso pesa na página inicial.

## Como medimos

- `npm run build` + `npx astro preview` (localhost), página `/`.
- `npx lighthouse`, telemóvel, só desempenho, throttling simulado (predefinido), Chromium headless.
- 3 corridas por versão; a tabela mostra a mediana. Bytes de fonte = transferidos com `resourceType` Font.

## Resultados (mediana de 3)

| Versão | Pontuação | LCP | CLS | TBT | Fonte transferida |
|---|---|---|---|---|---|
| `main` (Space Grotesk) | 100 | 0,80 s | 0,010 | 69 ms | 22,6 KB (1 ficheiro) |
| `novo-design` (Mona Sans) | 98 | 0,87 s | 0,000 | 174 ms | 157,8 KB (1 ficheiro) |
| `novo-design` + preload | 100 | 0,75 s | 0,000 | 34 ms | 157,8 KB (1 ficheiro) |

Corridas individuais: main 100/100/100, novo-design 98/100/98, com preload 100/99/100. O TBT varia muito entre corridas (7–80, 16–177, 13–134 ms), por isso não o tomamos como sinal da fonte.

## Leitura

- A Mona Sans custa cerca de 135 KB a mais, mas só se descarrega um ficheiro (a itálica não é pedida na página inicial).
- Sem preload, o LCP sobe uns 60 ms; com preload fica até abaixo da `main`.
- O CLS melhora com a Mona Sans (0,010 → 0).
- Medição em localhost: a rede real (Cloudflare, cache) pode mudar os números absolutos, mas não a comparação.

## Recomendação

Manter a Mona Sans e juntar o `<link rel="preload">` da fonte normal em `src/layouts/Base.astro` (feito nesta branch, via `import ... ?url`, que aponta para o mesmo ficheiro com hash que o CSS usa). Não fazer preload da itálica. Se no futuro o peso incomodar, o próximo passo é um subset latino da Mona Sans.
