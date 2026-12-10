# Especificação do percurso entre páginas (fase 2 do plano do funil)

Âmbito: só `src/`. Nada foi editado. Números de linha são os do estado atual do working tree (index.astro e docs têm alterações por commitar; os números de index.astro podem deslocar se mudarem). Texto visível sem travessões. Tudo o que vem da frase da marca está marcado **(provisório)** até o Vicente a fechar (plano, secção 5 e 11).

## 1. Estado atual

### 1.1 Estrutura relevante
- `Fim.astro` (16 linhas): h2 fixo "Quer ver o seu negócio como um cliente o vê?" (l.6), lead fixo (l.7), `Botao href="/contacto/"` "Falar com a Pongu" + link WhatsApp (l.8). Sem props. Usado em 6 páginas: `index.astro:53`, `restauracao.astro:30`, `o-que-fazemos.astro:18`, `como-trabalhamos.astro:38`, `projetos.astro:39`, `sobre.astro:18`.
- `Cabecalho.astro`: nav global (l.3) com 5 links + "Contacto". O link "Contacto" da barra só fica visível depois de rolar (`.falar`, l.43 a 45), por isso no 1.º ecrã conta como o único pedido onde não há botão no conteúdo. No menu móvel há ainda o botão "Falar com a Pongu" (l.13), mas só com o menu aberto.
- `Rodape.astro`: l.5 tagline, l.6 as mesmas 5 páginas, l.7 mailto + `/contacto/`, legais.
- `Topo.astro` (só home): h1 l.5, ficha Tasca l.7 a 32, `.sub` l.33, `.oferta` l.35, botão "Falar com a Pongu" + link "Como trabalhamos" l.36. É o único pedido de contacto do 1.º ecrã da home (DESIGN.md).
- `Interior.astro`: migalhas fixas `Início > {title}` (l.8), h1, `intro`, `oferta`, slot. Sem botão no 1.º ecrã.
- `Base.astro:23`: JSON-LD `description: frase` (de `src/data/conteudo.ts:1`).
- `contacto.astro` não lê query string. `src/scripts/contacto.ts` não lê `location.search` (só `location.hash`, l.234 e 242). Primeiro passo do formulário hoje é `nome` (contacto.astro:20), depois `negocio` (l.28), `areas` (l.40). Valores válidos em `src/data/contacto.ts`: `negocio` = restauracao | comercio | servicos | outro; `area` = presenca | comunicacao | reservas | organizacao | processos | nao-sei.
- `astro.config`: `trailingSlash: 'always'`.
- Laranja: home usa o bloco `.laranja` (index.astro:31); `o-que-fazemos.astro:14` e `sobre.astro:14` usam `.bloco-laranja`. Cada página tem no máximo um. `restauracao`, `como-trabalhamos` (usa `.bloco-escuro`), `projetos` e `menu-digital` não têm.

### 1.2 Tabela por página

CTA de contacto = o botão do `Fim` (abaixo da dobra). Passo seguinte único = novo link `proximo` do `Fim`. "Falta" refere-se ao percurso (plano, secção 2).

| Página | Entrada de quem | Já mostra | Falta | Passo seguinte único (href, texto exato) | CTA contacto (href) |
|---|---|---|---|---|---|
| `/` | Pesquisa por "Pongu", link do WhatsApp | Ficha Tasca antes/depois, 4 perguntas, 4 áreas, método, CTA (index.astro, Topo.astro) | Passo único no fim; hoje há 4 saídas (áreas, "Ver o que fazemos", "Ver o método passo a passo", Topo "Como trabalhamos") e nenhuma para Restauração nem para a Tasca | `/restauracao/`, "Ver o que muda num restaurante" | `/contacto/` (sem parâmetro) |
| `/restauracao/` | Pesquisa "menu digital Amarante" | 6 situações (o que acontece, porquê, melhoria), oferta no 1.º ecrã | Prova perto do pedido (liga à Tasca); contexto no CTA | `/projetos/menu-digital/`, "Ver a Tasca do Exemplo" | `/contacto/?negocio=restauracao` |
| `/projetos/menu-digital/` | Quem vem de Restauração ou de Projetos | Demo do menu em ecrã de telemóvel, aviso "restaurante fictício" | **Sem Fim, sem saída** (só "Voltar a Projetos", l.33, sem barra final); sem passo seguinte nem CTA | `/como-trabalhamos/`, "Ver como trabalhamos" | `/contacto/?negocio=restauracao` |
| `/como-trabalhamos/` | Quem já viu a prova; pesquisa por método | 6 etapas, "Antes de começar", FAQ (FAQPage) | Nada: é a etapa 3 e o seguinte é o contacto. Falta só contexto opcional | nenhum `proximo` (o passo seguinte é o botão de contacto) | `/contacto/` (sem parâmetro) |
| `/o-que-fazemos/` | Pesquisa por serviço; âncoras da home | 4 áreas (o que inclui, objetivo), "Pontual ou continuado" (laranja) | Ligação ao caso concreto; sem saída para as outras páginas | `/restauracao/`, "Ver como fica num restaurante" | `/contacto/` (sem parâmetro) |
| `/projetos/` | Curioso, frio | Aviso de que não há projetos de clientes, 1 demo + 3 em preparação | Hoje liga só à demo e ao contacto | `/como-trabalhamos/`, "Ver como trabalhamos" | `/contacto/` (sem parâmetro) |
| `/sobre/` | Quer confirmar que é sério | Origem, "Vicente, fundador" (laranja) | Sem passo no percurso | `/como-trabalhamos/`, "Ver como trabalhamos" | `/contacto/` (sem parâmetro) |
| `/contacto/` | Todos | Formulário passo a passo, "O que acontece depois" | Ler `?negocio=` e `?area=` (F1); sem prova ao lado; fim do envio sem passo (F10, fase 5, fora desta spec) | n/a (destino) | n/a |
| `/privacidade/`, `/termos/`, `/cookies/` | Rodapé, formulário | Texto legal | Nada (sem Fim por desenho; rodapé chega) | n/a | n/a |
| `/404` | Link partido | "Voltar ao início" | Só uma saída | n/a (fora do percurso) | n/a |
| `/type-specimen/` | Interna, `noindex`, fora do sitemap | n/a | n/a | n/a | n/a |

Nota: `?area=` só se usa onde há uma área dominante. Nenhuma página atual a tem; ver 3.3 (opcional).

## 2. Mapa de links internos

### 2.1 Atual (sem contar Cabecalho e Rodape, que ligam todas as páginas às mesmas 5 + `/` + `/contacto/`)

```
/                 -> /o-que-fazemos/#apresentacao|comunicacao|captacao|organizacao (index:34)
                  -> /o-que-fazemos/ (index:35)
                  -> /como-trabalhamos/ (index:44 e Topo:36)
                  -> /contacto/ (Topo:36, Fim)   -> WhatsApp (Fim)
/restauracao/     -> /contacto/, WhatsApp (só Fim)
/o-que-fazemos/   -> /contacto/, WhatsApp (só Fim)
/como-trabalhamos/-> /contacto/, WhatsApp (só Fim)
/projetos/        -> /projetos/menu-digital  (sem barra, projetos.astro:28) ; /contacto/, WhatsApp
/projetos/menu-digital/ -> /projetos  (sem barra, menu-digital.astro:33). SEM Fim
/sobre/           -> /contacto/, WhatsApp (só Fim)
/contacto/        -> /privacidade/ (contacto.astro:104), mailto
Migalhas (Interior, Legal) -> /
```

Problemas:
- Entre as páginas de conteúdo não há links no corpo: Restauração, Sobre, O que fazemos e Como trabalhamos só têm Fim, que leva sempre ao contacto. O percurso depende da barra.
- Páginas sem saída útil: `/projetos/menu-digital/` (só "Voltar a Projetos"), `/404` (só início), `/contacto/` (só Privacidade).
- Páginas com 1 entrada no corpo: `/projetos/menu-digital/` (só de `/projetos/`), `/restauracao/` (0 entradas no corpo, só barra e rodapé), `/sobre/` (0 no corpo).
- Links sem barra final: `projetos.astro:28`, `menu-digital.astro:33` (dependem do redirect do Cloudflare; `trailingSlash: 'always'`).
- A Tasca da home (Topo) não liga à demo `/projetos/menu-digital/`.
- Cabecalho: `aria-current` compara `aqui === h` (l.7, l.12); em `/projetos/menu-digital/` o item "Projetos" não fica marcado.

### 2.2 Proposto

```
/                 -> (Fim.proximo) /restauracao/
/restauracao/     -> (Fim.proximo) /projetos/menu-digital/ ; contacto ?negocio=restauracao
/projetos/menu-digital/ -> (Fim.proximo) /como-trabalhamos/ ; contacto ?negocio=restauracao
/como-trabalhamos/-> contacto (sem proximo)
/o-que-fazemos/   -> (Fim.proximo) /restauracao/
/projetos/        -> (Fim.proximo) /como-trabalhamos/
/sobre/           -> (Fim.proximo) /como-trabalhamos/
/contacto/        -> sem alteração nesta fase
```

Percurso principal resultante: `/` ou `/o-que-fazemos/` → `/restauracao/` → `/projetos/menu-digital/` → `/como-trabalhamos/` → `/contacto/?negocio=restauracao`. `/projetos/` e `/sobre/` entram no percurso na etapa 3. Nenhuma página fica órfã nem sem saída (exceto legais e 404, por desenho). Mantêm-se os links locais existentes (home, âncoras de áreas, "Ver demonstração", "Voltar a Projetos").

Nota de coerência: o `proximo` de `/o-que-fazemos/` e `/` aponta para a Restauração por ser a única página de serviço dedicada hoje. Quando existirem `/perfil-google/` e `/menu-digital/` (fase 4), estes valores mudam; não são tratados aqui.

## 3. Alterações concretas

### 3.1 `src/components/Fim.astro`

Props novas (todas opcionais; sem props o componente fica igual ao atual):

```ts
const { proximo, negocio, area } = Astro.props as {
  proximo?: { href: string; texto: string };
  negocio?: 'restauracao' | 'comercio' | 'servicos' | 'outro';
  area?: 'presenca' | 'comunicacao' | 'reservas' | 'organizacao' | 'processos' | 'nao-sei';
};
const qs = new URLSearchParams(Object.entries({ negocio, area }).filter(([, v]) => v)).toString();
const contacto = '/contacto/' + (qs ? `?${qs}` : '');
```

Valores de `negocio`/`area` têm de ser os de `src/data/contacto.ts` (podem importar-se os tipos de `negocios`/`areas` com `typeof negocios[number][0]`, para o `tsc` apanhar erros).

- `Fim.astro:2-3` (frontmatter): acrescentar o código acima depois dos imports.
- `Fim.astro:5-9`: dentro do mesmo `<section class="wrap fim">` (tem de continuar a ser um só `section`, por causa de `main > section:last-of-type` em `index.astro:126`), inserir antes do `<h2>` (l.6):
  ```astro
  {proximo && <a class="seguinte" href={proximo.href}><span>{proximo.texto}</span><i aria-hidden="true">→</i></a>}
  ```
- `Fim.astro:8`: `href="/contacto/"` passa a `href={contacto}`. Texto do botão e do WhatsApp não mudam.
- `Fim.astro:10-16` (estilo): `.seguinte` como linha larga e própria, distinta do botão: `display:flex; justify-content:space-between; gap:16px; padding:24px 0; margin-bottom:64px; border-bottom:1px solid var(--line); font-size:clamp(24px,3.4vw,40px); font-weight:550; letter-spacing:-.025em; text-decoration:none; color:var(--k)`; estados `:hover`/`:focus-visible` por `translate` ou `text-decoration-color`, sem cor nova. Sem laranja (o laranja do botão `.cta i` já conta como pedido de ação; o `Fim` está abaixo da dobra). `margin-bottom:64px` no telemóvel `40px`. Todos os valores múltiplos de 4.
- Acessibilidade: o `proximo` não leva `aria-label`; o texto já é descritivo. Alvo ≥ 44px (garantido pelo padding).
- Regra de cópia: um `proximo` por página, nunca dois.

### 3.2 Alterações por página

| Ficheiro:linha | Alteração |
|---|---|
| `src/pages/index.astro:53` | `<Fim />` → `<Fim proximo={{ href: '/restauracao/', texto: 'Ver o que muda num restaurante' }} />` |
| `src/pages/restauracao.astro:30` | `<Fim />` → `<Fim negocio="restauracao" proximo={{ href: '/projetos/menu-digital/', texto: 'Ver a Tasca do Exemplo' }} />` |
| `src/pages/o-que-fazemos.astro:18` | `<Fim />` → `<Fim proximo={{ href: '/restauracao/', texto: 'Ver como fica num restaurante' }} />` |
| `src/pages/como-trabalhamos.astro:38` | sem alteração (`<Fim />`): o passo seguinte é o contacto |
| `src/pages/projetos.astro:39` | `<Fim />` → `<Fim proximo={{ href: '/como-trabalhamos/', texto: 'Ver como trabalhamos' }} />` |
| `src/pages/projetos.astro:28` | `href="/projetos/menu-digital"` → `href="/projetos/menu-digital/"` |
| `src/pages/sobre.astro:18` | `<Fim />` → `<Fim proximo={{ href: '/como-trabalhamos/', texto: 'Ver como trabalhamos' }} />` |
| `src/pages/projetos/menu-digital.astro:2` | acrescentar `import Fim from '../../components/Fim.astro';` |
| `src/pages/projetos/menu-digital.astro:34-35` | depois do `</section>` (l.34) e antes de `</Interior>` (l.35): `<Fim negocio="restauracao" proximo={{ href: '/como-trabalhamos/', texto: 'Ver como trabalhamos' }} />` |
| `src/pages/projetos/menu-digital.astro:33` | `href="/projetos"` → `href="/projetos/"` (o link "Voltar a Projetos" mantém-se; passa a haver Fim abaixo). Verificar que a regra de estilo da página não estiliza `section:last-of-type` de forma que apanhe o Fim |
| `src/pages/contacto.astro` + `src/scripts/contacto.ts` (F1) | Ler `new URLSearchParams(location.search)` no script (a página é estática; não há pré-preenchimento no servidor): se `negocio` ∈ valores válidos, marcar o radio, saltar o passo `negocio` e mostrar a resposta no resumo, editável; se `area` válido, marcar o checkbox correspondente. Parâmetro inválido: ignorar em silêncio. Sem JS o formulário continua a mostrar todos os passos sem pré-seleção (aceitável, a spec mantém a regra "funciona sem JS"). Detalhe da ordem das perguntas fica para a fase 3 |

Consequência para `npm test` (validação do formulário): acrescentar casos para `?negocio=` válido, inválido e ausente; nenhuma alteração à API.

### 3.3 Opcionais (não necessários para a fase 2)

- `Topo.astro:31` (`figcaption`): link discreto "Ver o menu da Tasca" para `/projetos/menu-digital/`. Não é pedido de contacto, mas fica no 1.º ecrã; se o Vicente achar demasiado, saltar.
- `o-que-fazemos.astro:7-12`: por área, link "Falar sobre isto" com `?area=`. Mapeamento de ids de `conteudo.ts` para valores de `contacto.ts` (não coincidem): `apresentacao` → `presenca`, `comunicacao` → `comunicacao`, `captacao` → `reservas`, `organizacao` → `organizacao`. Acrescentaria 4 CTAs de contacto na página; DESIGN.md só limita o 1.º ecrã, mas cada secção já tem a mesma forma repetida, por isso só avançar se a forma for distinta.
- `Cabecalho.astro:7,12`: `aria-current` com `aqui.startsWith(h)` (exceto `h === '/'`) para marcar "Projetos" em `/projetos/menu-digital/`.
- `Interior.astro:8`: prop `pai` para migalhas `Início > Projetos > Menu digital` na demo (o JSON-LD de `Base.astro:31-36` só tem 2 níveis; teria de acompanhar).
- `404.astro:10`: segunda saída (`/o-que-fazemos/`). Fora do percurso.

## 4. Frase da marca nos sítios atuais (provisório)

Rascunho do plano (secção 5), **não aprovado**:
> Para donos de restaurantes e pequenos negócios da zona de Amarante que não têm tempo para o digital, somos a consultoria local que vê o negócio de fora e trata do Google, do menu e das mensagens. Ao contrário de uma agência à distância, vamos ao negócio e conhecemos a restauração por dentro.

Regra do plano: uma frase, repetida com as mesmas palavras. Dividida em duas metades; cada sítio usa uma metade exata, sem reescrever.

| Sítio (ficheiro:linha) | Texto atual | Texto proposto (provisório) |
|---|---|---|
| `Topo.astro:33` (`.sub`, 1.º ecrã da home; o h1 l.5 não muda) | "Vemos o seu negócio como um cliente o vê, no Google, no menu e ao telefone, e corrigimos o que está a afastar clientes." | "Para donos de restaurantes e pequenos negócios da zona de Amarante que não têm tempo para o digital, somos a consultoria local que vê o negócio de fora e trata do Google, do menu e das mensagens." |
| `Topo.astro:35` (`.oferta`) | sem alteração (primeira conversa gratuita, zona servida) | n/a |
| `restauracao.astro:14` (`intro`, 1.ª frase "É a nossa primeira especialização, porque conhecemos o setor por dentro.") | substituir só a 1.ª frase | "Ao contrário de uma agência à distância, vamos ao negócio e conhecemos a restauração por dentro." As frases seguintes ("Cada restaurante tem necessidades diferentes... São situações que costumamos encontrar.") ficam |
| `index.astro:18` (`description`) | "Ajudamos pequenos negócios e restaurantes de Amarante a aparecer no Google, comunicar com clientes e organizar pedidos. Primeira conversa gratuita." | Primeira metade da frase, truncada pelo limite de ~155 caracteres: "Consultoria local para donos de restaurantes e pequenos negócios de Amarante: tratamos do Google, do menu e das mensagens. Primeira conversa gratuita." (resumo da mesma frase; a versão completa fica no `.sub`) |
| `src/data/conteudo.ts:1` (`frase`, usada em `Base.astro:23` no JSON-LD e em `Rodape` se for passada) | "A Pongu observa o seu negócio de fora, encontra o que pode funcionar melhor e ajuda a tratar disso consigo." | A frase completa do rascunho (as duas metades) |
| `Rodape.astro:5` | "O seu negócio visto de fora. Melhorado por dentro." | sem alteração (é o lema, não a frase) |
| `sobre.astro:5` (`intro`) | origem em 2026 | sem alteração; a frase não substitui a história |

Itens da secção 5 do plano que ficam fora do site (descrição do perfil Google, mensagem aos parceiros) não entram nesta spec.

Verificação a fazer antes de usar: (a) "trata do Google, do menu e das mensagens" tem de ser verdade para tudo o que está em `/o-que-fazemos/` (organização interna e processos não estão cobertos; o plano já aceita se "trata" incluir comunicação e organização); (b) "conhecemos a restauração por dentro" assenta na experiência descrita em `sobre.astro:9`; manter a regra do DESIGN.md de não atribuir ao Vicente experiência que ele não tem (por exemplo, não escrever "gerimos restaurantes"); (c) "zona de Amarante" vs. serviço em Porto e Vila Real (`Topo.astro:35`): pergunta aberta do plano (secção 11, "Zona").

## 5. Conformidade com DESIGN.md

- **Um só pedido de contacto no 1.º ecrã**: nenhuma alteração mexe no 1.º ecrã além do texto do `.sub` (3.2 e 4). O `Fim` está sempre abaixo da dobra. O `proximo` não é pedido de contacto. As páginas interiores continuam sem botão no 1.º ecrã (a barra só mostra "Contacto" depois de rolar).
- **Cada secção com forma própria**: o `proximo` é uma linha larga com seta, distinta do botão `.cta` e do `h2`; o `Fim` mantém a sua forma. Nenhuma página ganha secção nova, exceto a demo (que ganha só o `Fim`).
- **Laranja máx. 1 bloco**: sem blocos laranja novos. `Fim` não usa fundo laranja; a pílula `.cta i` do botão é pequena e já existe. Não acrescentar `.bloco-laranja` a `restauracao`, `projetos` nem `menu-digital` por causa desta fase.
- **Sem travessões**: todos os textos acima usam vírgula, dois pontos ou ponto final. `npm run build` valida (`scripts/verificar-privado.mjs`).
- **Múltiplos de 4px** nos valores novos de `.seguinte`.
- **Sticky a 128px do rodapé**: `Fim` já tem `padding-bottom:128px` (Fim.astro:11); não alterar.
- **Sem preço, sem NIF, assinatura "Vicente, fundador"**: nada novo toca nisso.

## 6. Verificação sugerida

1. `npm run build` (inclui verificação de travessões e dados pessoais) e `npm test`.
2. Percorrer: `/restauracao/` → "Ver a Tasca do Exemplo" → "Ver como trabalhamos" → botão do Fim → `/contacto/?negocio=restauracao` e confirmar o passo saltado.
3. `scripts/largura.js` (`/verificar-telemovel`) nas páginas alteradas, em especial `/projetos/menu-digital/` com o Fim novo.
4. `rg 'href="/[a-z-]*"' src` para confirmar que não restam links internos sem barra final.
