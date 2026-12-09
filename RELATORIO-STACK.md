# Relatório: stack atual vs. Bun + Astro + Svelte 5 + Tailwind 4

Data: 9 dez 2026 · Ramo: `ccr-a928c9d6-kudnqb` · O site em produção (`src/`, `public/`, `functions/`) **não foi alterado**.

---

## 1. O que existia (verificado no código)

| Camada | Stack atual |
|---|---|
| Framework | Astro 7.4.14, só HTML estático (12 páginas) |
| Linguagem | TypeScript |
| CSS | CSS próprio (`global.css`, 92 linhas, e `<style>` em cada componente), metido dentro do HTML |
| Interatividade | JavaScript simples em `src/scripts/` (formulário, painel, menu, ficha) |
| Pacotes | npm (`package-lock.json`), 2 dependências |
| Build | Vite (dentro do Astro) e mais 2 scripts próprios (Markdown, verificação de privacidade/CSP) |
| Servidor | Cloudflare Pages Functions: `functions/api/contacto.ts` (envia email pelo Resend) e `_middleware.ts` |
| Alojamento | Cloudflare Pages (`wrangler pages deploy`) |
| Segurança | CSP rígida em `public/_headers`: só deixa correr scripts inline com hash |

A stack proposta **já coincide** com a atual em Astro, TypeScript, Vite, Cloudflare Pages e GitHub.
**As diferenças reais são 3:** Svelte 5, Tailwind 4 e Bun.

---

## 2. Experiência 1: conversão (`prototipo/`)

**O que fiz:** copiei o site, troquei o npm pelo Bun, juntei o Tailwind e reescrevi **só o formulário de contacto** como componente Svelte com Tailwind.

**Ficheiros mudados:** `astro.config.mjs`, `package.json`, `bun.lock` (novo), `src/styles/tailwind.css` (novo), `src/components/Contacto.svelte` (novo), `src/pages/contacto.astro`, `src/layouts/Base.astro`, `public/_headers`. Apagados: `src/scripts/contacto.ts` e `contacto-painel.ts`.

**Problemas que encontrei:**
1. O build falhou: o Svelte mete 2 scripts dentro do HTML e a tua CSP bloqueia-os. Foi preciso juntar 2 hashes ao `_headers`. Esses hashes podem mudar quando se atualiza o Astro.
2. A página saltava ao carregar (CLS 0,42, nota 81). Corrigi com um truque de `<noscript>` e classes especiais. Depois disso, nota 100.
3. O reset do Tailwind alterou ligeiramente alguns espaçamentos.

Detalhes em `prototipo/RELATORIO.md`.

---

## 3. Experiência 2: site feito de raiz (`prototipo-nativo/`)

**O que fiz:** um projeto novo, escrito desde o início para Bun + Astro + Svelte 5 + Tailwind 4. **Não aproveitei código do site atual.** Aproveitei só os textos (`src/lib/conteudo.ts`, `src/lib/contacto.ts`), o logótipo e a função do servidor (`functions/`), que não muda com a stack.

O assistente `bun create astro` não conseguiu descarregar modelos (rede bloqueada aqui). Montei o projeto à mão, com os mesmos ficheiros que ele criaria.

**Âmbito:** 6 páginas (início, o que fazemos, como trabalhamos, sobre, contacto, 404). Ficaram de fora restauração, projetos e as páginas legais. Já seguem o mesmo padrão; só falta tempo para as fazer.

### Estrutura
```
prototipo-nativo/
  astro.config.mjs        Astro + Svelte + Tailwind (plugin Vite) + sitemap
  package.json, bun.lock  Bun
  tsconfig.json           TypeScript estrito
  src/styles/app.css      Identidade em @theme (cores, fonte, animações) + 4 utilitários com nome
  src/layouts/            Base (SEO, Open Graph, JSON-LD, "saltar para o conteúdo"), Interior
  src/components/
    Botao.astro, Cabecalho.astro, Rodape.astro, Fim.astro    → HTML estático, 0 JS
    MenuMovel.svelte      ilha: só carrega no telemóvel (client:media)
    Ficha.svelte          ilha: "antes / com a Pongu", só carrega quando aparece no ecrã (client:visible)
    Formulario.svelte     ilha: formulário em 7 passos (client:load)
  src/pages/              6 páginas + robots.txt
  functions/              API do formulário (cópia; o caminho do import foi ajustado)
```

### Decisões
- **O formulário está escrito como uma lista de passos.** Cada passo tem pergunta, validação e resposta. Para juntar uma pergunta, acrescenta-se um item à lista.
- **As cores e a fonte estão num só sítio** (`@theme`). As páginas usam classes como `bg-laranja` e `text-meio`.
- **FAQ sem JavaScript**, com o `<details>` nativo do browser.
- **Sem JavaScript, o formulário não funciona.** Aparece um aviso com o email. **Isto é uma perda em relação ao site atual**, que sem JS envia o formulário de forma normal. Recuperar isso em Svelte exige o truque descrito na Experiência 1.
- Também não fiz: CSP, `_headers`, `llms.txt`, Markdown para agentes, WebMCP, o painel que esconde o menu ao descer, as fotos ilustradas da ficha.

### Verificações
- `astro check`: 0 erros. Primeiro falhou porque o Astro ainda não suporta TypeScript 7 e tive de instalar o 6. Excluí `functions/` da verificação, porque faltam os tipos do Cloudflare.
- Teste automático do formulário (Playwright, ecrã 390×844): erro sem nome, "Não sei" exclusivo, telefone inválido, resumo, editar e voltar, envio. **Os dados enviados são iguais aos do site atual. 0 erros na consola.**
- Menu do telemóvel abre e fecha com Esc. A ficha muda ao carregar no botão (ver `prototipo-nativo/captura-inicio-telemovel.png`).
- Encontrei e corrigi 1 erro: a pílula da ficha não deslizava, porque no Tailwind 4 a classe `translate-x-*` usa a propriedade `translate` e não `transform`.

---

## 4. Medições

Condições: esta máquina, Chromium 1243 sem janela, Lighthouse 13.8.0 em perfil telemóvel, servidor local (`serve`), 3 corridas cada. Sem rede real, sem Brotli, sem CDN.

### Página inicial
| | Atual | De raiz (Svelte+Tailwind) |
|---|---|---|
| JavaScript | 4,2 KB (2,4 KB gzip) | 56,2 KB (23,0 KB gzip) |
| CSS | 23,2 KB (5,0 KB gzip) | 30,5 KB (7,1 KB gzip) |
| HTML | 37,0 KB (8,5 KB gzip) | 48,3 KB (12,9 KB gzip) |
| Total transferido (Lighthouse) | 64,3 KB | 72,2 KB |
| Performance / Acessib. / SEO / Boas práticas | 100/100/100/100 | 100/100/100/100 |
| FCP = LCP | 0,6–0,7 s | 0,6–0,7 s |
| CLS | 0,016 | 0 |

### Página de contacto
| | Atual | Conversão | De raiz |
|---|---|---|---|
| JavaScript (gzip) | **4,9 KB** | 28,0 KB | 27,6 KB |
| JavaScript (original) | 10,8 KB | 70,8 KB | 68,3 KB |
| CSS (gzip) | 5,8 KB | 8,3 KB | 7,1 KB |
| HTML (gzip) | 10,1 KB | 15,3 KB | 12,0 KB |
| Total (Lighthouse) | 68,4 KB | 98,7 KB | 76,1 KB |
| Performance | 100 | 100 (81 antes da correção) | 99–100 |
| Acessib. / SEO | 100 / 100 | 100 / 100 | 100 / 100 |
| TBT | 0–70 ms | 0 ms | 0–120 ms |
| CLS | 0 | 0 (0,42 antes) | 0 |
| Funciona sem JS | **Sim** | Sim (com truque) | **Não** (só aviso) |

### Projeto
| | Atual | Conversão | De raiz |
|---|---|---|---|
| Build | 0,77–1,05 s | 1,08–1,24 s | 1,0–1,9 s |
| Instalar dependências | — | 4,6 s | 6,9 s |
| node_modules | 159 pastas, 163 MB | 174, 222 MB | 229, 269 MB |
| Dependências diretas | 2 | 6 | 7 (+3 de desenvolvimento) |
| Código | formulário: 508 linhas | formulário: 344 linhas | **6 páginas: 653 linhas, 45 KB** (o atual, para as mesmas peças: ~1150 linhas, 71 KB) |

### Tempo e tokens
- Conversão: ~7 min (23:24 → 23:31), incluindo a correção da CSP e do salto.
- De raiz: ~6 min (23:37 → 23:43), incluindo o teste e a correção da ficha.
- **Tokens: não tenho acesso a esse número.** O consumo real aparece na tua conta, no uso da sessão. Qualquer número que eu desse aqui seria inventado.

---

## 5. O que os números dizem

**A favor da stack nova (de raiz):**
- **Cerca de 40% menos código** para as mesmas páginas. Atenção: o site atual tem coisas que o novo não tem (CSP, envio sem JS, menu que se esconde, fotos ilustradas). Parte da diferença vem daí.
- Tudo num só sítio: cada componente junta estrutura, estilo e comportamento. Para mim, e para outras IAs, foi mais rápido de escrever e é mais fácil de ler.
- Nota igual: 100 em velocidade, acessibilidade e SEO.

**Contra:**
- **5 a 10× mais JavaScript** nas páginas com interação: ~23–28 KB contra 2–5 KB comprimidos. A maior parte é o próprio Svelte (`client.js`, ~20 KB gzip). Paga-se assim que há uma ilha.
- **Choca com a tua CSP:** as ilhas metem scripts dentro do HTML. É preciso manter hashes que mudam com as versões do Astro.
- **Perde-se o formulário sem JS**, ou volta-se a ele com truques.
- O dobro das dependências instaladas: mais atualizações para fazer e mais coisas que podem partir.
- O Bun não acelerou nada mensurável (builds de ~1 s nos três casos). Não testei o Bun no Cloudflare Pages.

**O que o Lighthouse não apanha:** num telemóvel fraco com rede lenta, 25 KB a mais de JavaScript notam-se mais do que num servidor local. Não medi isso.

---

## 6. Veredito

**Opção 3: migração parcial, e só quando houver motivo.**

- **Mantém** Astro + TypeScript + Cloudflare Pages + npm. Já são a base da proposta e funcionam.
- **Não adotes o Bun.** Não trouxe ganho medível, e o npm é o que o Cloudflare e a maior parte das ferramentas assumem por defeito.
- **Tailwind 4:** traz ganho real na escrita e na consistência. O custo é reescrever todo o CSS (~2–3 dias para 12 páginas). Só vale a pena se fores redesenhar o site.
- **Svelte 5:** só para uma funcionalidade nova com muito estado, por exemplo um simulador de orçamento ou uma área de cliente. Para o formulário atual não compensa: o mesmo resultado custa 5× mais JavaScript.

**Critério para mudar:** quando tiveres uma funcionalidade que leve mais de 300 linhas de JavaScript simples para fazer, faz essa em Svelte e mede de novo.
