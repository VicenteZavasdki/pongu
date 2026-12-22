# Como tudo se mede na Pongu

Regras curtas para o site parecer feito por uma mão só. Os valores vivem em `:root` (`src/styles/global.css`); usa sempre o token, nunca um número solto.

## 1. Letra: 5 degraus + 2 títulos

| Token | Tamanho | Para quê |
|---|---|---|
| `--tx-xs` | 14px | legendas, metadados, notas de rodapé |
| `--tx-s` | 16px | navegação, botões, etiquetas, texto de cartão |
| `--tx` | 19px | texto corrido (tamanho do `body`) |
| `--tx-l` | 23px | lead, frase de destaque, notas à mão |
| `--tx-xl` | 28px | título de cartão, h3 |
| `--tx-h2` | 36 a 72px | títulos de secção |
| `--tx-h1` | 48 a 128px (168 no topo do início) | o título da página (um por página) |

Regra: cada degrau é cerca de 1,2 vezes o anterior. Se um tamanho não está na tabela, está errado.
Títulos em Familjen Grotesk (peso 500, tracking negativo só nos grandes), texto em IBM Plex Sans, rótulos e números em IBM Plex Mono.

## 2. Espaço: múltiplos de 4

4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Dentro de um componente: 4 a 24. Entre componentes: 32 a 64. Entre secções: 96 a 128 (64 a 80 no telemóvel).
- Exceção: posições de afinação ótica (`top`, `translate`) podem ser ímpares.

## 3. Raios

Controlos `--r-c` 24px (cápsula a 48px de altura), cartões `--r-p` 20px. Os três painéis da página inicial ficam a 0.

## 4. Sombras

Nenhuma. A profundidade vem das três cores.

## 5. Marca, ícones, toque

- Logótipo: `--logo` = 24px de altura, na barra. No rodapé a palavra ocupa a largura toda.
- Ícones: 16px dentro de botões, 20px em listas, 24px sozinhos. Traço de 1,5 a 2px.
- Toque: tudo o que se clica tem pelo menos `--toque` = 44px.
- Largura máxima: `--largura` = 1920px: topo, secções, barra e rodapé partilham a mesma margem.
- Ecrãs grandes: escreve-se em px, o build converte em rem e o `html` cresce acima de 1920px. A 3840px a página é a de 1920px ao dobro.

## 6. Cor (resumo; detalhe em DESIGN.md)

Papel `#F4F1EA`, tinta `#14110F`, marca `#FF5A1F` (tinta sobre laranja e laranja sobre tinta: 6,03:1). Secundário no papel `#57514B` (6,9:1), no laranja `#3B1608` (5,2:1), no preto `#B5ADA3` (8,5:1). Laranja como texto no papel não chega: usar `--acento` `#B93A0B` (5,1:1).
