# Direção visual do novo design (fase 1, issue #55)

Decidido pelo Vicente a 10 dez 2026: o laranja pode ocupar áreas grandes; cada secção tem forma própria, como nas referências (lista em `docs/plano-design.md`).

## Ideia
Uma página que se lê como uma sequência de capas: cada secção é um ecrã com uma composição diferente e um número grande. A "imagem" da Pongu é o próprio produto: as fichas da Tasca do Exemplo (Google, menu, mensagens), até haver fotografias reais.

## Tipografia
- Mona Sans, uma só família (decidido a 10 dez, ver `design/identidade.md`).
- Títulos de capa muito maiores: `clamp(56px, 12vw, 176px)`, peso 500, entrelinha 0.92, espaçamento entre letras -0.03em.
- Números de secção (`01`, `02`…) do mesmo tamanho que os títulos de capa, em laranja texto ou no fundo.
- Corpo 18 a 20px, nunca mais de 36em de largura.

## Cor
- Marfim `#F4F1EA` continua a ser o fundo principal.
- Laranja `#FF5A1F` em blocos grandes (faixas, painéis, fundo de uma secção inteira). Texto sobre laranja sempre preto `#111` (contraste 6,1:1); nunca branco (cerca de 3:1, falha AA).
- Preto `#111` como fundo de uma secção no máximo, texto marfim.
- No máximo um bloco laranja e um bloco preto por página: o resto respira em marfim.

## Composição por secção (página inicial)
| # | Secção | Forma |
|---|---|---|
| — | Topo | Título enorme a toda a largura; a ficha da Tasca sobrepõe-se ao título (como a foto sobre "HELLO, I'M"). Um só pedido de contacto. No telemóvel a ficha aparece no primeiro ecrã. |
| 01 | Perguntas para começar | Número enorme à esquerda; as 4 perguntas como cartões que se deslizam para o lado no telemóvel (não empilhados). |
| 02 | Não precisa de saber onde está o problema | Frase gigante a toda a largura, com as palavras a ganhar cor com o scroll. Sem mais nada. |
| 03 | Como podemos ajudar | Bloco laranja a toda a largura; as 4 áreas em grelha 2×2 com texto preto. No telemóvel, 2×2 compacto, só títulos (descrição na página interior). |
| 04 | Como trabalhamos | Faixa preta; as fichas da Tasca em leque com o scroll; uma frase e um link. |
| — | Fim | Pedido de contacto, como hoje. |

## Telemóvel (desenhado à parte, não espremido)
- Cada secção cabe em cerca de um ecrã; menos texto visível de cada vez.
- Deslizar para o lado em vez de empilhar quando houver 4 ou mais itens iguais.
- Rodapé em 2 colunas compactas.
- Alvos de toque de 44px ou mais. Sem scroll lateral da página.

## Movimento (fase 3)
Fichas em leque, palavras que ganham cor, capas numeradas. Só transform e opacity. Versão parada com "reduzir movimento" e quando o navegador não suportar animações ligadas ao scroll.

## O que fica igual
Logótipo palavra, botões `.cta`, links `.link`, espaços em múltiplos de 4, sem travessões, sem preço fixo, "antes" da Tasca idêntico ao original.
