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
| `--tx-h2` | 32 a 44px | títulos de secção |
| `--tx-h1` | 44 a 72px | o título da página (um por página) |

Regra: cada degrau é cerca de 1,2 vezes o anterior. Se um tamanho não está na tabela, está errado.
Texto e títulos em IBM Plex Sans (títulos peso 500, tracking ligeiramente negativo só nos grandes). IBM Plex Mono para rótulos, números, metadados e talões. Caveat (manuscrita) só nas notas das correções.

## 2. Espaço: múltiplos de 4

4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Dentro de um componente: 4 a 24. Entre componentes: 32 a 64. Entre secções: 96 a 128 (64 a 80 no telemóvel).
- Exceção: posições de afinação ótica (`top`, `translate`) podem ser ímpares.

## 3. Raios

| Token | Valor | Para quê |
|---|---|---|
| `--r-c` | 8px | controlos: botões, campos, chips, quadrado ↻ |
| `--r-p` | 4px | papel: cartões, comanda, faixas |

Nada em pílula. O papel não é redondo.

## 4. Sombras: uma só

`--sombra-papel`: `0 1px 2px rgb(0 0 0/.06), 0 8px 24px -12px rgb(0 0 0/.18)`. Só nos objetos de papel (comanda, cartões, faixas). Controlos e barra não têm sombra.

## 5. Marca, ícones, toque

- Logótipo: `--logo` = 24px de altura, na barra e no rodapé. O rodapé é simples, sem palavra gigante.
- Ícones: 16px dentro de botões, 20px em listas, 24px sozinhos. Traço de 1,5 a 2px.
- Toque: tudo o que se clica tem pelo menos `--toque` = 44px.
- Largura máxima: `--largura` = 1248px; a barra e as molduras alinham por ela.

## 6. Cor (resumo; detalhe em DESIGN.md)

Fundo `#F6F3EC`, papel elevado `#FFFDF8`, tinta `#1B1A17`, secundário `#5A564D` (6,6:1), muted `#8A857A` (3,3:1: só texto grande e linhas), linhas `rgb(27 26 23/.10)`. Acento vermelho caneta `#C8321E` (4,82:1 sobre o fundo, 5,26:1 sobre o papel elevado). Verde `#2F6B3A` só para "corrigido". Botão `.cta`: fundo tinta, hover `#33312C`. Ponto da lente laranja `#FF5A1F` só no logótipo.
