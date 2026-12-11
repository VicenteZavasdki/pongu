# Especificação de implementação: formulário de contacto (plano-funil secção 3, F1 a F6)

Âmbito: F1 a F6 e a nova ordem de 8 passos. Fora de âmbito: F7 (sessionStorage), F8 (email de confirmação), F9 (assunto com classificação), F10 (página final). Nada é editado por esta especificação; os números de linha são do estado atual do repositório (main, working tree com `docs/estado.md`, `scripts/estado.mjs`, `src/pages/index.astro` modificados; nenhum desses toca no formulário).

Estado atual verificado: site estático (sem `output`/adapter em `astro.config.*`), formulário com 7 passos `nome, negocio, areas, meio, contacto, mensagem, resumo`; testes em `scripts/contacto.test.ts` (`npm test` = `node scripts/contacto.test.ts`, só testa `validar`, `tratar`, `onRequest`; não há testes de DOM).

## 1. Nova ordem e identificadores

`PASSOS` passa a:

| # | id (`data-passo`) | Conteúdo | Obrigatório |
|---|---|---|---|
| 1 | `negocio` | tipo de negócio (cartões, rádio) | sim; saltado se vier válido no link |
| 2 | `areas` | o que melhorar (cartões, caixas) | sim |
| 3 | `zona` | onde fica (cartões, rádio) | sim |
| 4 | `prazo` | para quando (cartões, rádio) | sim |
| 5 | `nome` | nome + nome do negócio (2 campos de texto) | nome sim; nome do negócio não |
| 6 | `contacto` | meio (cartões Email/Telefone) + campo email ou telefone, no mesmo passo | sim |
| 7 | `extra` | como nos conheceu (cartões) + mensagem (textarea) | não (ambos) |
| 8 | `resumo` | resumo e envio | n/a |

Mudanças estruturais: o passo `meio` desaparece (fundido em `contacto`); `mensagem` passa a `extra` e ganha a pergunta de origem; `nome` passa de 1.º a 5.º; `zona` e `prazo` são novos.

Nomes de campo (formulário, JSON e FormData): `negocio`, `areas`, `zona`, `prazo`, `nome`, `nomeNegocio`, `meio`, `email`/`telefone` (só sem JS) / `contacto` (JSON), `origem`, `mensagem`, `website`, `t`.

Valores aceites (listas novas em `src/data/contacto.ts`, partilhadas por página, script, API e testes):

- `zonas`: `amarante` Amarante, `porto` Porto, `vila-real` Vila Real, `outro` Outro.
- `prazos`: `ja` Já, `proximos-meses` Nos próximos meses, `a-explorar` Só a explorar.
- `origens`: `recomendacao` Recomendação, `parceiro` Parceiro, `google` Google, `redes` Redes sociais, `outro` Outro.

## 2. Texto exato por passo

Sem travessões (DESIGN.md). Português europeu. Os cartões usam o mesmo markup `label.card > input + span.ck + span.tx > b (+ small)`.

**Passo 1, `negocio`** (inalterado). Legenda: "Que tipo de negócio tem?" Cartões (título / subtítulo, já em `negocios`): Restauração / Restaurantes, cafés, bares e similares; Comércio / Lojas e retalho; Serviços / Empresas e profissionais; Outro / Outras atividades. Erro: "Escolha o tipo de negócio."

**Passo 2, `areas`** (inalterado). Legenda: "O que gostaria de melhorar no seu negócio?" Ajuda: "Pode escolher mais do que uma opção." Cartões: os de `areas`; "Ainda não sei. Preciso de ajuda a identificar." é exclusivo (já implementado). Erro: "Escolha pelo menos uma opção."

**Passo 3, `zona`** (novo). Legenda: "Onde fica o seu negócio?" Cartões, só título: Amarante, Porto, Vila Real, Outro. Radio `name="zona"`, `required`. Erro: "Escolha onde fica o seu negócio."

**Passo 4, `prazo`** (novo). Legenda: "Para quando precisa?" Cartões, só título: "Já", "Nos próximos meses", "Só a explorar". Radio `name="prazo"`, `required`. Erro: "Escolha para quando precisa."

**Passo 5, `nome`** (alterado). Passa a ter `h2` (já não é a `label`, porque há dois campos): `<h2 id="q-nome" class="q">Como se chama?</h2>`.
- Campo 1: `<label for="f-nome">O seu nome</label>`, `name="nome"`, `required maxlength="80" autocomplete="name"`. Erros (inalterados): "Escreva o seu nome." / "O nome tem no máximo 80 caracteres."
- Campo 2: `<label for="f-negocio-nome">Nome do negócio <span class="opc">(opcional)</span></label>`, `name="nomeNegocio"`, `maxlength="80" autocomplete="organization" autocapitalize="words" enterkeyhint="next"`, sem `required`. Erro (só se passar de 80 por colagem programática, o `maxlength` impede à mão): "O nome do negócio tem no máximo 80 caracteres." em `data-erro="nomeNegocio"`.
- Rótulos por cima do campo, sem placeholder obrigatório.

**Passo 6, `contacto`** (fundido). Legenda do grupo de cartões: "Como prefere que entremos em contacto consigo?" Cartões: "Email", "Telefone" (`name="meio"`, `required`, classe `cards duas`). Por baixo, no mesmo passo, os campos `.campo[data-campo=email|telefone]` já existentes (rótulos "Email" e "Telefone", placeholders "nome@exemplo.pt" e "912 345 678"), um aberto de cada vez conforme `meio` (função `abreCampo`). Erros:
- Sem meio escolhido: "Escolha como prefere ser contactado." (`data-erro="meio"`).
- Email vazio: "Escreva o seu email." Inválido: "Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt"
- Telefone vazio: "Escreva o seu telefone." Inválido: "Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678"

**Passo 7, `extra`** (novo, une origem e mensagem). `h2`: "Para terminar, duas perguntas opcionais."
- Fieldset 1, legenda (classe menor que `.q`, p. ex. `.q2`, 1.125rem/600): "Como nos conheceu? <span class="opc">(opcional)</span>". Cartões, só título: "Recomendação", "Parceiro", "Google", "Redes sociais", "Outro". Radio `name="origem"`, sem `required`.
- Textarea: `<label for="f-msg">Quer acrescentar alguma coisa? <span class="opc">(opcional)</span></label>`, `name="mensagem"`, `maxlength="2000"`, placeholder atual ("Por exemplo: o que o levou a contactar-nos.") mantido.
- Erro de mensagem passada de 2000: "A mensagem tem no máximo 2000 caracteres." (`data-erro="mensagem"`).
- Botão principal: "Saltar" quando origem e mensagem estão ambas vazias; "Continuar" caso contrário; "Guardar" quando se edita a partir do resumo (regra existente, linha 103 de `contacto.ts`, alargada a origem).

**Passo 8, `resumo`**. Título "Confirme o seu pedido" (inalterado). Linhas e ordem (rótulo / valor / passo de edição):
1. Tipo de negócio / rótulo do cartão / `negocio`
2. A melhorar / rótulos separados por " · " / `areas`
3. Onde fica / rótulo / `zona`
4. Para quando / rótulo / `prazo`
5. Nome / valor / `nome`
6. Nome do negócio / valor ou "Não indicado" / `nome`
7. Email ou Telefone / valor / `contacto`
8. Como nos conheceu / rótulo ou "Não indicado" / `extra`
9. Mensagem / valor ou "Sem mensagem" / `extra`

O valor "—" atual (`contacto.ts:77`) viola a regra dos travessões e passa a "Sem mensagem". `aria-label` dos botões: `Editar ${rótulo em minúsculas}` (mantém). Botão de envio, nota RGPD e página `feito`: inalterados (a nota "guardamos até 2 anos" da secção 4 não faz parte de F1 a F6).

## 3. Validação por passo

Regra comum: o browser valida ao clicar Continuar/Enter e ao `submit` (todos os passos, por ordem; o primeiro inválido é mostrado, `voltarAoResumo = true`); o erro limpa-se assim que o valor passa a válido (handler `input`, `contacto.ts:155-166`, inalterado). O servidor repete tudo e devolve `422 {ok:false, erro:"validacao", campo}` com o primeiro campo inválido na ordem abaixo.

| Campo | Browser | Servidor (`validar`) |
|---|---|---|
| `negocio` | um rádio marcado | string, `Object.hasOwn(NEGOCIOS)`; senão `campo:'negocio'` |
| `areas` | pelo menos 1 | array de 1 a 5, valores em `AREAS`, sem repetidos, `nao-sei` isolado (inalterado) |
| `zona` | um rádio marcado | string trim, `Object.hasOwn(ZONAS)`; senão `campo:'zona'` |
| `prazo` | um rádio marcado | idem com `PRAZOS`; `campo:'prazo'` |
| `nome` | trim não vazio, até 80 | inalterado, `campo:'nome'` |
| `nomeNegocio` | até 80 (trim); vazio é válido | `undefined`/`null`/`''` válido (guarda `''`); não string, ou trim com mais de 80: `campo:'nomeNegocio'`. Remover quebras de linha/tabs ao compor o email (usar `linha()` já existente) |
| `meio` | um rádio marcado | `email` ou `telefone` (inalterado) |
| `contacto` | regras existentes de email/telefone | inalterado, `campo:'contacto'` |
| `origem` | opcional; só valores da lista | `undefined`/`null`/`''` válido (guarda `''`); valor não vazio fora de `ORIGENS`, ou não string: `campo:'origem'` |
| `mensagem` | até 2000 | inalterado |

Ordem de validação no servidor: `negocio, areas, zona, prazo, nome, nomeNegocio, meio, contacto, origem, mensagem`. (A ordem do primeiro `campo` devolvido não é contrato; os testes devem verificar um campo inválido de cada vez.)

`zona` e `prazo` obrigatórios no servidor: um pedido antigo (página em cache sem os campos) recebe 422 e a mensagem "Há um dado que não conseguimos validar..." (ver Riscos).

Mapeamento de `j.campo` do servidor para passo (`contacto.ts:193`): `email|telefone|contacto|meio` → `contacto`; `nome|nomeNegocio` → `nome`; `origem|mensagem` → `extra`; `negocio|areas|zona|prazo` → o próprio. `valida(p)` do passo `extra` tem de mostrar o erro nos `data-erro` respetivos.

Email interno (`compor`): acrescentar linhas "Onde fica: <rótulo>", "Para quando: <rótulo>", "Nome do negócio: <valor ou (não indicado)>", "Como nos conheceu: <rótulo ou (não indicado)>"; assunto inalterado (F9 está fora de âmbito). `Pedido` ganha `zona, prazo, nomeNegocio, origem`.

## 4. Pré-preenchimento pelo link (F1)

Parâmetros: `?negocio=`, `?area=`, `?origem=`. Função pura em `src/data/contacto.ts`:

```ts
export function lerLink(search: string): { negocio?: string; area?: string; origem?: string }
```
- Usa `new URLSearchParams(search)`; para cada parâmetro usa só o **primeiro** valor (`get`); ignora repetidos.
- Valor aceite só se for **exatamente** uma chave da lista (`negocio` ∈ `negocios[*][0]`, `area` ∈ `areas[*][0]`, `origem` ∈ `origens[*][0]`), minúsculas, sem trim/normalização, verificado com `Object.hasOwn` sobre um objeto/`Set` (rejeita `toString`, `__proto__`, `constructor`). Qualquer outro valor é ignorado em silêncio: sem erro, sem mensagem, sem eco do valor na página.
- O valor nunca entra em `innerHTML`, nem em seletor CSS: aplica-se percorrendo `f.querySelectorAll('input[name=...]')` e comparando `input.value === valor`, e marcando `checked = true`.
- `area` aceita só uma área (`?area=presenca`); `nao-sei` é válido. Não se aceitam listas.

Com JS:
1. **Script inline** (`modoPassos`, `contacto.astro:8`): além do que faz hoje, lê `location.search` e, se `negocio` for válido (lista de valores injetada em build a partir de `negocios`), marca esse rádio, põe `f.dataset.pre = 'negocio'` e move o atributo `data-ativo` da secção `negocio` para a secção `areas`. Razão: evita o salto visível do passo 1 para o 2 (o script de módulo corre depois do primeiro desenho). O hash CSP deste script é recalculado no build (`insertScriptHash`, linha 9), pelo que mudar o texto não exige ação manual; o comentário na linha 8 ("o hash está em `public/_headers`") já não corresponde ao que `_headers` contém (não há `sha256` lá; `script-src` tem `'unsafe-inline'`), pelo que a nota deve ser corrigida.
2. **Script de módulo** (`contacto.ts`): chama `lerLink(location.search)`; aplica `area` (marca a caixa) e `origem` (marca o rádio) e, se ainda não estiver feito, `negocio`. Se `negocio` válido: `saltados = ['negocio']`. Os passos `areas` e `extra` **não** são saltados (a pessoa confirma ou muda; `?area=` e `?origem=` só pré-marcam).
3. O primeiro passo visível é `areas` quando `negocio` veio no link; não se move o foco ao carregar (`mostra(i, false)`, como hoje).
4. Não há alteração do URL nem gravação (nada em storage; coerente com a decisão de F7 em aberto).

Sem JS ou com o script a falhar:
- O site é estático: o servidor não vê a query ao gerar a página, por isso **não há pré-preenchimento sem JS** (todas as perguntas aparecem, ninguém é impedido de responder; 3.3.7 não é violado porque o link não é informação introduzida pela pessoa no processo).
- Se só o script de módulo falhar (inline correu): o rádio `negocio` pode já vir marcado pelo inline; ao fim de 4 s o `modoPassos` remove `.js` e o formulário volta ao modo simples com esse rádio marcado e todas as secções visíveis (correto).

Casos de borda:
- `?negocio=restauracao&area=presenca&origem=parceiro`: passo 1 saltado, passo 2 com "Presença online e website" marcada, passo 7 com "Parceiro" marcado.
- `?negocio=XYZ`: ignorado, formulário normal.
- `?negocio=Restauracao` (maiúscula) ignorado.
- Voltar do passo 2 com `negocio` saltado: o botão Voltar está oculto no primeiro passo visível.
- O resumo mostra "Tipo de negócio" com **Editar**: abre o passo 1 (com `voltarAoResumo = true`, botão "Guardar"), apesar de estar na lista de saltados; depois de guardar volta ao resumo.

## 5. Contador "Pergunta X de N" (F6)

Definições (função pura `contador(passo, saltados)` em `src/data/contacto.ts`, com `PASSOS` exportado de lá):
- `visiveis = PASSOS.filter((p) => !saltados.includes(p))`.
- `perguntas = visiveis.filter((p) => p !== 'resumo')`; `N = perguntas.length` (7 normalmente; 6 se `negocio` saltado).
- `X = perguntas.indexOf(passo) + 1`. Para `resumo`, ou para um passo saltado aberto a partir do resumo, devolve `null` (sem contador).

Texto: `Pergunta ${X} de ${N}`. Exemplos: sem salto, passo 4 `prazo` = "Pergunta 4 de 7"; com `negocio` saltado, `areas` = "Pergunta 1 de 6", `extra` = "Pergunta 6 de 6"; `resumo` sem contador (texto fixo "Confirme o seu pedido" já existente).

Apresentação e semântica:
- Cada título de passo (`h2.q` ou `legend.q`) ganha como primeiro filho `<span class="n" data-n hidden></span>`; `mostra()` escreve o texto só no passo ativo e tira o `hidden` (os restantes ficam vazios e ocultos). O contador faz assim parte do nome acessível do grupo/campo ("Pergunta 3 de 7 Onde fica o seu negócio?") e é lido ao focar o controlo; não há região `aria-live` extra (evita anúncio duplo).
- `.n { display:block; font-size:var(--t4, .9375rem); font-weight:400; color:var(--meio); letter-spacing:0 }`.
- Barra `#progresso` (`role=progressbar`): `aria-valuemax = visiveis.length` (8, ou 7 com salto) em runtime (o atributo estático `aria-valuemax="7"` na linha 15 deixa de servir), `aria-valuenow = posição em visiveis`, `aria-valuetext` = texto do contador, ou "Confirme o seu pedido" no resumo. `--p = posição / visiveis.length` (como hoje).
- Texto "menos de 1 minuto" do plano: ver pergunta aberta 1; por omissão **não** se escreve nenhuma promessa de tempo.
- Sem JS: `hidden` mantém os spans ocultos e a barra continua `hidden`.

## 6. Acessibilidade (WCAG 2.2) e sem JS

- **Foco** (2.4.3, 2.4.11): mantém-se o comportamento atual (foco no primeiro campo ou no cartão marcado; no resumo, no `h2` com `tabindex=-1`). Os cartões novos reutilizam o `outline` 2px e o `scroll-margin-bottom: 96px` já existentes. Ao saltar o passo 1, não se move o foco no carregamento. Desvio a decidir: o plano diz "foco no título de cada passo"; hoje o foco vai ao controlo, onde o nome acessível já inclui o título (e agora o contador). Ver pergunta 4.
- **Anúncios** (4.1.3, 3.3.1): erros continuam `role="alert"` em `<p class="erro" data-erro>`; `#estado` (`role=status`) para envio; sem anúncio novo ao mudar de passo.
- **Erros** (3.3.1, 3.3.3): cada mensagem diz o campo e a ação; `aria-invalid="true"` no controlo de texto (para cartões, a mensagem associada por `aria-describedby` do fieldset, como hoje). Novos fieldsets: `aria-describedby="e-zona"`, `"e-prazo"`; origem não tem erro visível (valores só vêm de cartões).
- **Alvos** (2.5.8): `.card` tem `min-height:56px`; botões e ligações do formulário já ≥ 44px de altura efetiva. Novos cartões usam a mesma classe.
- **3.3.7 Entrada redundante**: o pré-preenchimento (F1) evita pedir o tipo de negócio/área/origem já conhecidos; as respostas mantêm-se ao andar para trás (estado no DOM; não se limpa nada ao mudar de passo); mesmo após falha de envio mantêm-se. O email/telefone preenchido e depois trocado de meio não é copiado entre campos (comportamento atual).
- **3.3.2 Rótulos**: todos os campos têm `<label>` visível acima; "(opcional)" dentro do rótulo.
- **1.3.5 Finalidade**: `autocomplete` em nome (`name`), nome do negócio (`organization`), email (`email`), telefone (`tel`).
- **2.2.1/2.3.3**: animações respeitam `prefers-reduced-motion` (regras existentes cobrem as secções novas por serem `section[data-ativo]`).
- **Cartões de opção única opcionais** (`origem`): um rádio não se pode desmarcar; ver pergunta 3.
- **Sem JS**: `.pf:not(.js)` mostra todas as secções (menos `resumo` e `feito`) numa página só; `meio` e ambos os campos email/telefone visíveis; contador e barra ocultos; o `submit` normal envia `application/x-www-form-urlencoded` com `zona`, `prazo`, `origem`, `nomeNegocio`; o servidor responde 303 para `/contacto/#enviado` ou `#erro`. `lerPedido` (ramo FormData) tem de ler os campos novos. O `required` HTML não é aplicado (`novalidate`), por isso a validação sem JS é só a do servidor, com o aviso genérico `#erro` (comportamento existente).

## 7. Alterações por ficheiro

### `src/data/contacto.ts`
- Depois da linha 26: acrescentar `zonas`, `prazos`, `origens` (tuplas `[valor, rótulo]` `as const`), `PASSOS`, `lerLink(search)` e `contador(passo, saltados)`.
- Sem acesso a `document`/`window` neste ficheiro (é importado pela Function e pelo teste em Node).

### `src/pages/contacto.astro`
- L3: importar `zonas, prazos, origens`.
- L8 (`modoPassos`): lógica do pré-preenchimento de `negocio` (secção 4) e correção do comentário sobre o hash.
- L15: remover o `aria-valuemax="7"` estático (o valor é posto pelo JS) ou deixar `8`.
- L22-26 (secção `nome`): mover para depois de `prazo`; deixar de ter `data-ativo`; `h2` "Como se chama?" + 2 campos (secção 2).
- L28-38 (`negocio`): passa a primeira e leva `data-ativo`; legenda ganha `<span class="n" data-n hidden>`.
- L40-51 (`areas`): span do contador.
- Novas secções `zona` e `prazo` depois de `areas`, markup igual a `negocio`.
- L53-76: fundir `meio` e `contacto` numa só `section[data-passo=contacto]` (cartões `meio` primeiro, depois `.campo`s e os `<p data-erro>`); apagar a secção `meio` isolada; um só `aria-labelledby`.
- L78-81 (`mensagem`): passa a `section[data-passo=extra]` com o fieldset de origem e a textarea (secção 2).
- Todos os títulos de passo: `<span class="n" data-n hidden>`.
- L117 em diante (CSS): `.n`, `.q2`, `.cards.uma` (se se quiser uma coluna em `prazo`, 3 cartões); ajustar `.pf.js section[data-passo=contacto] { gap:0 }` (L223) porque a secção passa a ter cartões e campos (gap 12px entre cartões e campos, 0 só entre campos).
- Valores gerados com `.map` a partir de `zonas`, `prazos`, `origens` (como já se faz com `negocios`).

### `src/scripts/contacto.ts`
- L1: importar listas novas, `PASSOS`, `lerLink`, `contador`.
- L6: remover `PASSOS` local; `type Passo` do `PASSOS` importado.
- L8-9: `ROT_ZONA`, `ROT_PRAZO`, `ROT_ORIGEM`.
- L18-22: adicionar `inNegocioNome`, `inOrigem` (consulta a `input[name=origem]:checked`).
- Novo `let saltados: string[]` e uso de `visiveis`: `mostra`, `voltar` (L135), `seguinte` (L131) e o ciclo de `submit` (L171) passam a navegar pela lista de visíveis, mas o `submit` valida **todos** os passos, incluindo os saltados (garante que um `negocio` do link inválido nunca passa).
- L46-60 (`valida`): ramos novos `zona`, `prazo`; `nome` valida também `nomeNegocio`; `contacto` valida `meio` primeiro (mensagem "Escolha como prefere ser contactado." com foco no primeiro cartão) e depois o campo; `extra` valida mensagem ≤ 2000; apagar o ramo `meio`.
- L62-67 (`abreCampo`): chamada também quando o passo `contacto` é aberto e quando `meio` muda (L161); sem mover foco.
- L69-88 (`resumo`): novas linhas e rótulos (secção 2), L77 sem "—".
- L90-120 (`mostra`): contador nos spans, `aria-valuemax/now/text`, texto do botão para `extra` (L103) considerando origem+mensagem, foco: `nome` → `inNome`, `contacto` → campo ativo se `meio` já escolhido senão primeiro cartão, `extra` → textarea só se já tiver conteúdo, senão primeiro cartão de origem (decisão a confirmar na pergunta 5).
- L129-130: apagar o caso especial `meio` (o passo já é um só).
- L155-166: no handler `input`, `t.name === 'mensagem' || t.name === 'origem'` atualiza o texto do botão (L162).
- L178-187 (`corpo`): acrescentar `zona`, `prazo`, `nomeNegocio`, `origem`.
- L193-194: novo mapeamento `campo → passo` (secção 3).
- L231 (`mostra(0,false)`): antes, aplicar `lerLink` e definir `saltados`; `mostra` para o índice do primeiro passo visível.
- L234-248: sem alteração; o regresso `#enviado` continua a funcionar.

### `src/scripts/contacto-painel.ts`
- L33 `rotulos`: `{ negocio:'Tipo de negócio', areas:'Melhorar', zona:'Onde fica', prazo:'Para quando', nome:'Nome', nomeNegocio:'Nome do negócio', contacto:'Contacto', origem:'Como nos conheceu', mensagem:'Mensagem' }` (a chave `meio` deixa de existir; o espelho já filtra respostas vazias).
- L35-43 (`resposta`): ramos `zona`, `prazo`, `origem` via `txt('input[name=...]')`; `nomeNegocio` via `f.elements.namedItem`; o ramo `contacto` mantém a lógica atual do meio.

### `functions/api/contacto.ts`
- L65: importar `zonas, prazos, origens`.
- L75-78: mapas `ZONAS`, `PRAZOS`, `ORIGENS` (`Object.fromEntries`).
- L104-107 (`Bruto`) e L115-116, L125-126 (`lerPedido`, ramos JSON e FormData): ler `zona, prazo, nomeNegocio, origem`.
- L131 (`Pedido`) e L133-164 (`validar`): validação da secção 3; retorno com os campos novos.
- L166-184 (`compor`): linhas novas no corpo (assunto inalterado). Nota: o assunto da L168 usa "—" (email interno, não é texto visível do site; não verificado por `verificar-privado.mjs` mas fica registado na pergunta 6).

### `scripts/contacto.test.ts`
- L5: `base` ganha `zona:'amarante', prazo:'ja', nomeNegocio:'', origem:''`.
- L32: o `FormData` sem JS ganha `zona`, `prazo` (obrigatórios), opcionalmente `origem`, `nomeNegocio`.
- L18 e L28, L37: atualizar as contagens nas mensagens de `console.log`.
- Casos novos (secção 8).

### `design/formulario-contrato.md`
- Atualizar o JSON do pedido, os rótulos, a lista de passos, os campos e o DOM (`meio`/`mensagem` já não existem; `zona`, `prazo`, `extra` existem). O contrato é referido pelo cabeçalho de `functions/api/contacto.ts` (L2).

## 8. Casos de teste novos (`npm test`)

`validar` (campo devolvido, um de cada vez; `base` válido devolve `ok`):
1. `zona: 'lisboa'` → `zona`; `zona: ''` → `zona`; `zona: undefined` → `zona`; `zona: 'toString'` → `zona`; `zona: 'vila-real'` → `ok`.
2. `prazo: 'amanha'` → `prazo`; `prazo: undefined` → `prazo`; `prazo: 'a-explorar'` → `ok`.
3. `nomeNegocio: 'x'.repeat(81)` → `nomeNegocio`; `nomeNegocio: 123` → `nomeNegocio`; `nomeNegocio: '  '`, `undefined`, `null` → `ok`; `'Tasca do Zé'` → `ok`.
4. `origem: 'tv'` → `origem`; `origem: 5` → `origem`; `origem: 'constructor'` → `origem`; `''`, `undefined`, `null`, `'redes'` → `ok`.
5. Valores guardados: `validar` devolve `nomeNegocio` aparado e `origem` `''` quando ausente.

`tratar`/`onRequest`:
6. Pedido JSON sem `zona` → resposta `422` com `{ok:false, erro:'validacao', campo:'zona'}` e `envios` inalterado.
7. FormData sem JS com `zona`, `prazo`, `origem`, `nomeNegocio` → 303 para `/contacto/#enviado` e `envios` +1; o corpo enviado à Resend (capturar `body` no `fetch` simulado) contém "Onde fica:", "Para quando:", "Nome do negócio:", "Como nos conheceu:".
8. FormData sem `zona` → 303 para `/contacto/#erro`, sem envio.

`lerLink` (puro, em Node):
9. `?negocio=restauracao&area=presenca&origem=parceiro` → os três.
10. `?negocio=XYZ`, `?negocio=Restauracao`, `?negocio=`, `?negocio=toString`, `?negocio=__proto__`, `?area=nao-existe`, `?origem=Google` → `{}`.
11. `?negocio=comercio&negocio=outro` → só `comercio` (primeiro).
12. `?negocio=<script>` e `?negocio=restauracao%22]` → `{}`.

`contador` (puro):
13. Sem saltos: `contador('negocio', [])` = `{x:1,n:7}`; `contador('extra', [])` = `{x:7,n:7}`; `contador('resumo', [])` = `null`.
14. Com `negocio` saltado: `contador('areas', ['negocio'])` = `{x:1,n:6}`; `contador('extra', ['negocio'])` = `{x:6,n:6}`; `contador('negocio', ['negocio'])` = `null`.

Fora do alcance de `npm test` (verificação manual com `/verificar-telemovel` ou chrome-devtools; não há testes de DOM no projeto): salto do passo 1 sem piscar, contador em cada passo, pré-marcação de `area` e `origem`, voltar/Editar com passo saltado, regresso `#enviado`/`#erro`, modo sem JS (desativar JS e submeter).

## 9. Riscos

1. **Fusão `meio` + `contacto`** altera o fluxo do teclado (Enter no cartão valida o passo inteiro) e o texto de `[data-erro=meio]`; é a única forma de chegar a 8 passos com +2 cartões, como o plano calcula.
2. **Zona e prazo obrigatórios no servidor**: um separador antigo aberto antes do deploy (JS em cache) envia sem `zona`/`prazo` e recebe 422 com "Há um dado que não conseguimos validar", sem indicar qual (o passo certo não existe nesse JS).
3. **Contador sem aviso falado**: só se ouve ao focar o controlo; leitores de ecrã em modo de navegação podem não o ler a menos que naveguem para o título.
4. **Script inline**: mais código no `modoPassos` para pré-marcar o rádio; o hash CSP é automático, mas um erro neste script deixa o formulário em modo simples após 4 s.
5. **Pré-preenchimento só com JS**: quem tem JS desativado vê todas as perguntas (comportamento correto, mas sem o salto).
6. **Rádio de origem não desmarcável** e `?origem=` pré-marcado: a pessoa não consegue apagar essa resposta, só trocá-la.
7. **Layout**: 3 cartões (`prazo`) e 5 (`origem`) em grelha de 2 colunas deixam um cartão sozinho; 4 (`zona`) ficam 2x2.
8. **Texto visível com "—"**: só o placeholder do resumo (`contacto.ts:77`) está afetado hoje; o assunto do email interno (`contacto.ts` da Function, L168) também tem "—" mas não é texto do site.
9. **`design/formulario-contrato.md`** fica desatualizado se não for editado junto.

## 10. Perguntas em aberto para o Vicente

1. O plano diz "Pergunta 3 de 8, menos de 1 minuto". A especificação conta só perguntas (7, ou 6 com salto) e deixa o resumo sem número. Prefere "de 8" a incluir o resumo? Quer a frase "menos de 1 minuto" (não há medição; sem ela, nada de promessa de tempo)?
2. Quando o link traz `?negocio=` válido, o passo 1 é saltado e o contador começa em "1 de 6". Concorda, ou prefere mostrar sempre o passo 1 já marcado?
3. Pergunta "Como nos conheceu?": acrescenta-se um cartão "Prefiro não dizer" para quem escolheu sem querer (o plano lista só Recomendação, Parceiro, Google, Redes, Outro)?
4. Foco ao mudar de passo: manter no primeiro controlo (hoje) ou passar para o título do passo como diz a secção 4 do plano? Em passos de texto, focar o título obriga a um Tab extra antes de escrever.
5. No passo 7, o foco inicial vai para o primeiro cartão de origem (e a textarea fica a seguir) ou para a textarea?
6. `zona` e `prazo` obrigatórios no servidor (rejeita pedidos sem eles) ou aceitar vazio e tratar como "não indicado"?
7. Rótulo da origem "Redes sociais" (plano diz "Redes"). Confirma? E "Parceiro" não tem subtítulo: quer um (por exemplo "Indicação de um parceiro da Pongu")?
8. Que páginas passam a usar os links `?negocio=`, `?area=`, `?origem=` e com que valores? Hoje nenhuma ligação do site os usa (pesquisa em `src/`); a especificação só trata de receber os valores.
