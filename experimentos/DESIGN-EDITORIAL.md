# Direção editorial da Pongu

Proposta para o protótipo `exp-editorial` (só a página inicial). Complementa `DESIGN.md` e `design/identidade.md`; as regras desses ficheiros continuam a valer (sem travessões, sem NIF nem nome completo, um só pedido de contacto no primeiro ecrã, espaços em múltiplos de 4).

## Ideia

A Pongu vende um olhar de fora. O site deve ler-se como um caderno de observação: títulos grandes e calmos, listas numeradas como notas de campo, fotografias documentais de restaurantes reais com legenda. Nada de ilustrações, ícones decorativos nem imagens de banco.

## Composição por secção (página inicial)

Cada secção tem uma forma própria; a "split" 1:2 fica para as páginas interiores.

| Secção | Composição | Porquê |
|---|---|---|
| Topo | Título em duas linhas a toda a largura; texto e ficha da Tasca lado a lado (ficha à esquerda no computador, texto primeiro no telemóvel). | A ficha é a "fotografia" do primeiro ecrã: mostra o produto sem pedir scroll. |
| Perguntas para começar | Índice: título por cima, perguntas numeradas `01–04` em grelha 2×2, número grande em laranja texto. | Lê-se como uma lista de verificação, não como um parágrafo. |
| Não precisa de saber onde está o problema | Fotografia larga (21:9 no computador, 4:3 no telemóvel) e, por baixo, o título grande à esquerda e o texto deslocado para a direita (colunas 7 a 12). | Primeiro mostra-se o sítio, depois diz-se a frase. Quebra a repetição de colunas. |
| Como podemos ajudar | Título e link "Ver o que fazemos" na mesma linha; quatro áreas em quatro colunas (2 no tablet, 1 no telemóvel), cada uma com filete preto de 2px por cima e número pequeno. | As quatro áreas pesam o mesmo; a grelha diz isso sem palavras. |
| Como trabalhamos | Banda escura a toda a largura (`--k` de fundo, `--c` de texto) com o texto à esquerda e uma fotografia 4:5 à direita. | Um só momento escuro na página dá ritmo e separa "o que fazemos" de "como". Sem botões dentro (o `.cta` não funciona em fundo escuro). |
| Fim | Como está (componente partilhado com as páginas interiores). | Fecha com o pedido de contacto. |

## Grelha

- Largura máxima 1248px, margem 24px (como hoje).
- 12 colunas, intervalo 24px a partir de 900px; abaixo disso uma coluna, intervalo 16px.
- Texto corrido nunca passa de 36em (cerca de 70 caracteres).
- Ordem do DOM = ordem visual no telemóvel. Reordenações (`order`, `grid-column`) só dentro de `@media (min-width:900px)`.

## Ritmo vertical

- Unidade base 4px. Tokens propostos (no protótipo só existe `--s-sec`): `--s-1:8px`, `--s-2:16px`, `--s-3:24px`, `--s-4:32px`, `--s-5:48px`, `--s-6:64px`, `--s-7:96px`, `--s-8:128px`.
- Entre secções: 96px no computador, 64px no telemóvel (`--s-sec`). Dentro de uma secção: título → conteúdo 32px; itens de lista 24px.
- Linhas finas (`--line`) só entre itens; entre secções basta o espaço. A banda escura dispensa linhas.

## Tipografia

Space Grotesk variável (`@fontsource-variable/space-grotesk`, eixo `wght` 300–700, um só ficheiro latin de cerca de 22 KB em woff2). Com o eixo variável não há custo extra por usar 450 ou 550.

| Token | Tamanho | Peso | Uso |
|---|---|---|---|
| `--t-capa` | `clamp(40px, 6vw, 80px)`, entrelinha 1 | 500 | título do topo |
| `--t-1` | `clamp(32px, 4.4vw, 56px)`, entrelinha 1.05 | 500 | títulos de secção grandes (problema, banda) |
| `--t-2` | `clamp(24px, 2.6vw, 32px)`, entrelinha 1.15 | 500 | títulos de índice (perguntas, áreas) |
| `--t-lead` | 20px, entrelinha 1.5 | 400 | entrada de secção, perguntas |
| `--t-corpo` | 16px, entrelinha 1.6 | 400 | corpo |
| `--t-nota` | 14px | 450 | legendas, números de área |

Segunda fonte de texto: **não proponho**. Uma serifa de leitura (por exemplo Source Serif 4 variável) custaria cerca de 40 a 60 KB mais um pedido no caminho crítico, para uma página com pouco texto corrido. Só vale a pena se aparecerem artigos ou estudos de caso longos; aí, carregar só nessas páginas.

## Cor

Mantém-se a paleta de `identidade.md`. Regras novas:

- Proporção aproximada: 85% marfim `--c`, 10% preto `--k` (texto e uma banda escura por página, no máximo), 5% laranja.
- Laranja `--o` só em pontos, discos e sublinhados. Números e marcadores em texto usam `--ot` (#BF3A06, AA no marfim).
- Na banda escura: texto `--c`, texto secundário `--claro` (#c4bfb5, 10:1 no `#111`), contorno de foco `--o` (o `--ot` fica abaixo de 3:1 no preto).
- Lugares de fotografia: `--cinza` (#ECE8E0) com legenda em `--meio` (6,6:1).

## Sistema de CSS (sem Tailwind)

```
src/styles/global.css
  @layer reset, base, layout, componentes, utilitarios;
  :root { tokens: cor, tipo, espaço, curvas }   (fora das camadas)
  @layer reset       box-sizing, margens a zero, imagens em bloco
  @layer base        body, h1–h3, p, a, :focus-visible, reduced-motion
  @layer layout      .wrap, .split (páginas interiores), grelha de 12
  @layer componentes .cta, .link, .etiqueta, .processo, .faq
  @layer utilitarios .sr
src/components/*.astro   <style> com âmbito: só o que é do componente
src/pages/*.astro        <style> com âmbito: composição da página
```

- Tokens sempre em `:root`, nunca valores soltos nos componentes (exceto larguras de grelha).
- Os estilos com âmbito do Astro ficam fora das camadas, por isso ganham sempre às camadas globais. É o que queremos: a página manda na sua composição.
- Cuidado na migração: dentro de camadas, `!important` inverte a prioridade (o bloco de `prefers-reduced-motion` passa a ganhar às camadas posteriores, o que aqui é desejável, mas tem de ser verificado). Migrar `global.css` para camadas é um passo à parte, com capturas das páginas interiores antes e depois. **No protótipo não migrei**: os tokens novos foram para `:root` e a composição nova vive em `index.astro`.
- Nomes em português, curtos, por papel (`.indice`, `.banda`, `.lugar-foto`), não por aparência.

## Guia de fotografia documental

**O que fotografar** (restaurantes reais de Amarante, com autorização escrita do dono):

1. A sala a meio do serviço de almoço, com clientes de costas ou desfocados.
2. O dono ou a equipa a trabalhar (ao balcão, na cozinha, a escrever o prato do dia no quadro). Nunca a posar para a câmara.
3. Objetos que contam o problema: o menu em papel gasto, o quadro de giz, o caderno de reservas, o telemóvel com mensagens de pedidos, a porta com o horário colado.
4. Pratos da casa como são servidos, na mesa do restaurante, não num fundo de estúdio.
5. A fachada e a rua (a ponte de São Gonçalo ao fundo só se for o sítio real).

**Luz**: natural, de janela, entre as 11h e as 15h. Sem flash. Se a sala for escura, subir o ISO e aceitar grão; não iluminar como estúdio.

**Enquadramento**: à altura dos olhos ou da mesa. Deixar espaço à volta (a fotografia vai ser cortada para 21:9 e 4:3). Horizonte direito. Uma coisa principal por fotografia.

**Evitar**: caras reconhecíveis sem autorização, crianças, matrículas, ecrãs com dados de clientes, filtros, HDR exagerado, fotografias de banco, ilustrações geradas, "mãos a apontar para um portátil".

**Formatos e tamanhos**:

| Uso | Proporção | Lado maior a entregar |
|---|---|---|
| Fotografia larga de secção | 21:9 (computador), 4:3 (telemóvel, mesma foto recortada) | 2560px |
| Fotografia na banda / cartão | 4:5 | 1600px |
| Prato | 1:1 | 1200px |

**Entrega ao site**:

- JPEG de qualidade máxima ou o original da câmara, em `src/assets/fotos/<restaurante>/<aaaa-mm-dd>-<assunto>.jpg` (minúsculas, sem acentos nem espaços).
- Um ficheiro `legenda.txt` por pasta: uma linha por fotografia com nome do ficheiro, legenda curta (sem travessões) e o texto alternativo.
- Apagar os metadados GPS antes de entregar (`exiftool -gps:all= ficheiro.jpg`).
- O site gera AVIF/WebP e tamanhos com `<Image>`/`<Picture>` do Astro (`astro:assets`), com `width`/`height` sempre definidos (CLS 0). Só a primeira fotografia visível leva `loading="eager"`; as outras `lazy`.
- Autorização por escrito de cada restaurante guardada fora do repositório.

## No protótipo

As fotografias são lugares marcados com a legenda "Fotografia: …" a descrever o que lá vai. Têm `aspect-ratio` fixo, por isso trocar o bloco por `<Picture>` com as mesmas proporções não muda o layout.
