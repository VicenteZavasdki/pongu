# Formulário de contacto: TS nativo vs. Svelte 5 vs. Solid 2

Data: 10 dez 2026. O formulário de `/contacto/` foi feito de 3 formas, e cada uma é uma cópia completa do site (12 páginas) em que só o formulário muda:

| Variante | Pasta | Pré-visualização |
|---|---|---|
| TS nativo (o atual) | `experimentos/frameworks/ts/` | https://exp-form-ts.pongu.pages.dev/contacto/ |
| Svelte 5, ilha `client:load` | `experimentos/frameworks/svelte/` | https://exp-form-svelte.pongu.pages.dev/contacto/ |
| Solid 2, ilha `client:load` | `experimentos/frameworks/solid/` | https://exp-form-solid.pongu.pages.dev/contacto/ |

Os scripts de medição estão em `experimentos/frameworks/medir/` e os dados brutos em `medir/resultados/*.json`.

## Versões
- Astro 7.4.14 e Vite 8.4.1 (iguais nas 3), Node 26.13.1, npm.
- Svelte 5.60.2 com `@astrojs/svelte` 9.1.6.
- Solid: `solid-js` 2.0.5 e `@solidjs/web` 2.0.5, com `@astrojs/solid-js` 8.0.0 (que usa `@solidjs/vite-plugin` 3.0.1 e `@astrojs/solid-js-renderer` 0.2.0).
  - O Solid 2 é estável: `latest` = 2.0.5, `v1-latest` = 1.9.20.
  - O `@astrojs/solid-js` 8 exige `solid-js ^2.0.0`, por isso não foi preciso recuar para o Solid 1.
- Medição: Lighthouse 13.8.0, Playwright 1.65.2, Chrome for Testing 159.0.8154.6 (headless), web-vitals 5.3.0, wrangler 4.170.0.
- Máquina: Intel i3-10110U com 4 threads. Rede: a de casa, até à Cloudflare.

## Condições (iguais para as 3)
**O mesmo HTML e o mesmo CSS**
- O `<style>` de `contacto.astro` passou para `src/styles/contacto-form.css`, igual nas 3, incluindo no `ts`.
- Saíram os `:global()`, e as regras ficaram aninhadas em `.dividido`. É preciso porque os elementos das ilhas não recebem `data-astro-cid` e o CSS não pode vazar para o resto da página.
- Verificação: `medir/visual.mjs` tira 18 capturas do mesmo percurso (8 passos × 1280 e 390 px, mais o formulário sem JS nas duas larguras). Comparadas com o build original (CSS com âmbito do Astro), as 3 variantes dão **todas iguais píxel a píxel**.

**As mesmas funcionalidades**
- `medir/funcional.mjs` corre o mesmo teste nas 3, contra `pages.dev` e com a CSP real. Faz 11 verificações:
  - erro sem nome, que limpa ao escrever; Enter avança;
  - negócio obrigatório;
  - "Ainda não sei" exclusivo;
  - telefone inválido, com o campo certo aberto e focado;
  - botão "Saltar", que passa a "Continuar";
  - resumo e painel lateral;
  - editar o nome ("Guardar") e voltar ao resumo;
  - erro 500 do servidor (mensagem com `mailto`, foco no estado) e depois envio com o JSON exato;
  - 0 erros na consola e 0 violações de CSP (eventos `console` e `securitypolicyviolation`);
  - `prefers-reduced-motion`: o passo não anima;
  - sem JS:
    - `method=post` e `action=/api/contacto`, com todos os campos visíveis e os controlos do modo passo-a-passo escondidos;
    - um POST real `form-urlencoded` para `https://exp-form-<x>.pongu.pages.dev/api/contacto` devolve **303 → `/contacto/#enviado`**;
    - o POST leva o honeypot preenchido, para a função não enviar email.
- **Resultado: 11/11 nas 3.**

**Sem salto de layout (CLS 0)**
- O script inline de 1 linha ficou **byte a byte igual** nas 3, por isso o hash antigo continua válido. Fica depois da ilha e aplica `.js` antes da primeira pintura.
- Svelte: o estado começa já em modo JS no browser (`typeof window`), e a hidratação mantém a classe.
- Solid: começa igual ao servidor e liga o modo JS em `onSettled`, no mesmo ciclo, sem pintura pelo meio.
- O `PerformanceObserver` de `layout-shift`, no carregamento, mede:
  - no telemóvel (390 px), 0 nas 3;
  - no desktop, ≈0,013–0,017 nas 3, com as mesmas fontes (`div.dividido`, `li`, `a.falar`) e na altura em que a fonte web carrega. Não vem da hidratação, e o `ts` também o tem.

**CSP**
- Continua o `public/_headers` com `script-src 'self' 'sha256-…'` e sem `'unsafe-inline'`. Cada ilha precisou de hashes extra:

| Variante | Hashes na CSP | Scripts inline extra |
|---|---|---|
| ts | 1 | nenhum |
| svelte | 3 (+2) | o runtime `astro-island` (4,9 KB) e a diretiva `client:load` |
| solid | 4 (+3) | esses 2 e o script de hidratação do Solid (`window._$HY`, que guarda cliques/input feitos antes de hidratar) |

- Todos são estáticos, ou seja, não mudam entre builds. Se o Astro ou o Solid forem atualizados, os hashes podem mudar, e o `verificar-privado.mjs` apanha isso no build.

## Resultados

### 1. JS da página /contacto/
Soma de todos os scripts que a página carrega: os `<script src>`, o `component-url` e o `renderer-url` das ilhas, os imports que esses puxam, e os scripts inline. Comprimido com `node:zlib` (gzip -9, brotli 11). A lista foi conferida com o que o Chromium descarrega de `pages.dev`, e é igual nas 3.

| Variante | Original | gzip -9 | brotli | Ficheiros + inline |
|---|---|---|---|---|
| ts | **11,0 KB** | **4,8 KB** | **4,3 KB** | 4 + 1 |
| svelte | 69,9 KB | 28,1 KB | 25,0 KB | 6 + 3 |
| solid | 100,7 KB | 39,3 KB | 35,5 KB | 6 + 4 |

**Onde estão os bytes** (original / gzip)

| Variante | Componente | Runtime | Inline |
|---|---|---|---|
| ts | `contacto.astro…js` 8,5 / 3,3 KB | — | — |
| svelte | `Contacto.js` 15,1 / 5,9 KB | `client.js` 47,7 / 18,5 KB | 5,4 / 2,3 KB |
| solid | `Contacto.js` 15,2 / 5,9 KB | `web.js` 78,7 / 29,7 KB | 5,8 / 2,6 KB |

- O código do formulário compilado pesa o mesmo nas duas ilhas. A diferença está no runtime.
- O runtime do Solid 2 é **maior** que o do Svelte 5 (29,7 vs. 18,5 KB gzip).
- Confirmado que é o build de produção: sem avisos de dev, com o export `browser.default` (`dist/solid.js`).

### 2. Tempo de `npm run build`
5 corridas alternadas, cada uma sem `dist`, `.astro` nem `node_modules/.vite`. O tempo inclui `markdown.mjs` e `verificar-privado.mjs`.

| Variante | Mediana | 5 corridas (ms) |
|---|---|---|
| ts | **2915 ms** | 3467, 2946, 2824, 2915, 2785 |
| svelte | 4027 ms | 4521, 3931, 4027, 4201, 4014 |
| solid | 3361 ms | 3696, 3148, 3321, 3390, 3361 |

### 3. Código e dependências
- O que conta como código do formulário:
  - ts: `contacto.astro`, `contacto.ts` e `contacto-painel.ts`;
  - ilhas: `contacto.astro` e o componente.
- `data/contacto.ts` (28 linhas) e `contacto-form.css` (119 linhas, 8,9 KB) são iguais nas 3 e não entram na conta.
- "Pacotes" = pastas com `package.json` em `node_modules`, a qualquer profundidade. A contagem coincide com `npm ls --all --parseable`.

| Variante | Linhas (não vazias) | Bytes | Deps diretas | Pacotes em node_modules | Tamanho |
|---|---|---|---|---|---|
| ts | 393 (362) | 21 260 | 2 | 186 | 118,8 MB |
| svelte | 306 (276) | 18 415 | 4 (+svelte, @astrojs/svelte) | 207 | 149,9 MB |
| solid | 316 (287) | 19 842 | 5 (+solid-js, @solidjs/web, @astrojs/solid-js) | 211 | 151,9 MB |

As ilhas têm cerca de 20% menos linhas: o estado declarativo substitui o `querySelector` e o `MutationObserver` do painel.

### 4. Lighthouse 13 (perfil telemóvel), contra pages.dev
- 5 corridas válidas por variante, alternadas ts → svelte → solid. Nenhuma falhou nem foi repetida.
- Valores: mediana [5 corridas].

| Variante | Perf. | LCP | TBT | CLS | Total transferido | JS transferido |
|---|---|---|---|---|---|---|
| ts | 100 [100, 93, 98, 100, 100] | 1001 ms [1001, 887, 1020, 976, 1156] | **39 ms** [39, 308, 19, 56, 13] | 0 [0, 0, 0,0979, 0, 0] | **70,9 KB** [70 939, 70 925, 70 906, 69 802, 69 841] | **6,5 KB** [6521, 6537, 6486, 6524, 6580] |
| svelte | 99 [99, 99, 97, 98, 100] | 923 ms [912, 914, 923, 956, 955] | 148 ms [92, 148, 209, 157, 89] | 0 [0, 0, 0, 0, 0] | 96,6 KB [96 653, 96 621, 96 640, 96 617, 96 024] | 30,8 KB [30 777, 30 778, 30 831, 30 213, 30 217] |
| solid | 96 [94, 96, 95, 98, 98] | 962 ms [986, 962, 887, 863, 980] | 215 ms [215, 226, 265, 172, 14] | 0 [0,0979, 0, 0, 0, 0,0979] | 109,7 KB [109 082, 109 741, 111 118, 112 438, 109 099] | 42,8 KB [42 072, 42 083, 43 448, 44 110, 42 822] |

- Acessibilidade: 100 em todas as 15 corridas.
- O JS transferido é medido com cabeçalhos, porque a Cloudflare serve em brotli.

### 5. INP com CPU 4× mais lento
- Percurso completo até ao resumo, com 9 teclas no nome, cliques nos cartões e "Continuar", telefone e mensagem.
- Teclas com `pressSequentially` e cliques reais, cerca de 30 interações por corrida.
- Mede-se de duas formas, que deram o mesmo valor em todas as corridas:
  - web-vitals `onINP` (atribuição, `reportAllChanges`);
  - `PerformanceObserver` de `event` com `durationThreshold` 16.
- Com menos de 50 interações, o INP **é** a pior interação. Em 14 das 15 corridas foi o clique em "Continuar" (`button.cta>span`); na outra foi uma tecla no `#f-tel` (Solid).
- "Pronto" = ms até o JS do formulário ficar ativo, com o CPU 4× mais lento.

| Variante | INP mediana | INP, 5 corridas | Pior clique (mediana) | Pior tecla (mediana) | Pronto (mediana) [5] |
|---|---|---|---|---|---|
| ts | 88 ms | 88, 80, 72, 88, 104 | 88 ms | 40 ms | 776 ms [776, 965, 666, 811, 688] |
| svelte | 80 ms | 88, 72, 80, 96, 64 | 80 ms | 40 ms | 879 ms [889, 776, 1099, 879, 860] |
| solid | 80 ms | 72, 72, 96, 80, 96 | 80 ms | 40 ms | 734 ms [734, 929, 699, 866, 657] |

**O INP não distingue as 3.** As séries anteriores, descartadas pelo motivo explicado em "Problemas", usaram os mesmos builds de `ts` e `solid` e deram:

| Variante | Série A | Série B |
|---|---|---|
| ts | 88 ms [88, 112, 72, 104, 88] | 72 ms [120, 72, 72, 72, 104] |
| svelte | 88 ms | 96 ms |
| solid | **152 ms** [176, 152, 96, 80, 176] | 104 ms [176, 104, 112, 80, 80] |

O mesmo build do Solid deu 152, 104 e 80 ms de mediana. A variação entre séries é maior que a diferença entre variantes. As 3 estão sempre abaixo dos 200 ms ("bom"), mesmo com o CPU 4× mais lento.

## Problemas encontrados e como foram resolvidos
1. **O CSS com âmbito não chega às ilhas.** Os elementos do Svelte e do Solid não recebem `data-astro-cid-…`. O CSS passou a um ficheiro partilhado, aninhado em `.dividido`. Para a comparação ser justa, o `ts` usa o mesmo ficheiro. As capturas confirmam que o resultado é igual ao original.
2. **Hashes da CSP.** O Astro mete inline o runtime das ilhas e a diretiva `load`, e o Solid acrescenta o `_$HY`. O build falhou no `verificar-privado.mjs`, que mostrou os hashes em falta; foram acrescentados ao `_headers` de cada variante.
3. **Solid 2: a leitura atrasa a escrita.** Depois de `setX(v)`, `x()` devolve o valor antigo até ao `flush()` ou à microtarefa seguinte. Foi preciso `flush()` em 2 sítios:
   - antes de dar foco ao passo novo;
   - antes de revalidar depois de cada campo (`muda()`).
   Outras mudanças da API 2.0: `onSettled` em vez de `onMount`; `class` em objeto/array, porque o `classList` deixou de existir; eventos em camelCase (`onclick` em minúsculas passou a ser atributo); `For` com `keyed`.
4. **Svelte: o `bind:group` dos checkboxes só atualiza no `change`, e pela ordem dos cliques.**
   - A revalidação corre em `input` e em `change`.
   - O resumo usa a ordem do DOM, como o original.
   - Esta correção foi feita **depois** da primeira publicação da Svelte. Ao conferir os bytes com a rede, o `Contacto.js` publicado não era o do código final.
   - Republiquei, voltei a correr o teste funcional e **repeti o Lighthouse e o INP das 3**. As séries antigas estão em `medir/resultados/descartado/`; os números do relatório são todos dos builds finais.
5. **web-vitals não reportava.** O `addInitScript` do Playwright isola o `var webVitals` da IIFE. Resolvido com `window.webVitals = webVitals` no mesmo script.
6. **O 500 simulado gera um "Failed to load resource" na consola.** O teste conta-o à parte e exige que apareça exatamente 1 vez; qualquer outro erro falha.

## Limitações
- Uma máquina e a rede de casa; o Lighthouse usa simulação (Lantern).
  - O TBT do `ts` teve corridas a 308 e 276 ms, apesar de ter 4,8 KB de JS, por isso o TBT é ruidoso.
  - A tendência repete-se nas séries descartadas: ts 67 ms, svelte 143 ms, solid 129 ms. Isso aponta para mais trabalho no arranque das ilhas, mas não separa a Svelte da Solid.
- O CLS de 0,0979 aparece de vez em quando nas 3 variantes (1–2 em 5), como na Fase 2. A causa não está provada e não depende do formulário.
- O INP foi medido em laboratório: 1 percurso, CPU 4× mais lento, desktop 1280 px, Chromium. Não é INP de campo.
- O `ts` usa o CSS partilhado (aninhado em `.dividido`) e não o `<style>` com âmbito. É visualmente igual ao original (verificado), mas o HTML fica 0,2 KB menor, sem os `data-astro-cid`.
- A comparação de bytes não conta os runtimes já em cache entre páginas, porque só esta página tem ilhas.
- Não foi testado em Safari nem Firefox, nem com leitor de ecrã.
- HTML de `/contacto/` (gzip): ts 9,9 KB, svelte 12,1 KB, solid 12,4 KB. A diferença é o runtime inline das ilhas, mais 13 comentários de hidratação na Svelte e 30 comentários e 26 `_hk` na Solid.

## Veredito
- **Para quem visita, o TS nativo é o mais leve** e não perde em nada medido:
  - JS: 4,8 KB gzip, contra 28,1 (Svelte, ~6×) e 39,3 (Solid, ~8×);
  - página: 26–39 KB menos transferidos;
  - TBT tendencialmente mais baixo;
  - build mais rápido;
  - 1 hash na CSP em vez de 3 ou 4.
- **O LCP, o CLS e o INP não distinguem as 3:** as diferenças estão dentro do ruído entre séries. Quem as usa não sente diferença.
- **As ilhas ganham só no código:**
  - cerca de 20% menos linhas, e o estado é declarativo, o que torna o painel e o resumo mais fáceis de manter;
  - em troca: 1 dependência de runtime, mais 21–25 pacotes, um runtime inline que obriga a manter hashes na CSP, e o cuidado com a hidratação para não haver CLS.
- **Svelte vs. Solid:**
  - a Svelte 5 fica com menos JS (−11 KB gzip) e menos hashes;
  - a Solid 2 tem build mais rápido (−0,7 s), mas exige `flush()` nos sítios certos por causa da leitura atrasada;
  - nas métricas de utilizador estão empatadas.
- **Para um formulário deste tamanho, não há ganho mensurável que justifique trocar o TS nativo.** Se houver um motivo para usar uma framework (mais formulários interativos, ou partilhar componentes), os dados favorecem ligeiramente a Svelte 5 pelo peso, não pela velocidade.
