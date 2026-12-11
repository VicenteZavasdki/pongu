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
| `--tx-h2` | 32 a 56px | títulos de secção |
| `--tx-h1` | 44 a 96px | o título da página (um por página) |

Regra: cada degrau é cerca de 1,2 vezes o anterior. Se um tamanho não está na tabela, está errado.
Títulos (h1, h2) e notas à mão em Fraunces; tudo o resto em IBM Plex Sans.

## 2. Espaço: múltiplos de 4

4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Dentro de um componente: 4 a 24. Entre componentes: 32 a 64. Entre secções: 96 a 128 (64 a 80 no telemóvel).
- Exceção: posições de afinação ótica (`top`, `translate`) podem ser ímpares.

## 3. Raios: concêntricos

| Token | Valor | Para quê |
|---|---|---|
| `--r-s` | 8px | miniaturas, fotos pequenas |
| `--r-m` | 12px | mock dentro de cartão, campos |
| `--r-l` | 20px | cartões, ficha |
| `--r-xl` | 32px | molduras de secção (24px no telemóvel) |
| `--r-pilula` | 99px | botões, barra, etiquetas |

Regra concêntrica: raio de dentro = raio de fora menos o espaço entre os dois. Cartão de 20px com 8px de margem leva mock de 12px.

## 4. Sombras: duas alturas

- `--camadas`: botões, barra, coisas pousadas.
- `--camadas-alto`: cartões, ficha, molduras, e o estado `:hover`.
- Ambas são várias sombras empilhadas (cada uma o dobro da anterior) + `--brilho` (fio de luz em cima).

## 5. Marca, ícones, toque

- Logótipo: `--logo` = 24px de altura, na barra e no rodapé. A palavra gigante do rodapé é decoração, não logótipo.
- Ícones: 16px dentro de botões, 20px em listas, 24px sozinhos. Traço de 1,5 a 2px.
- Toque: tudo o que se clica tem pelo menos `--toque` = 44px.
- Largura máxima: `--largura` = 1248px; a barra e as molduras alinham por ela.

## 6. Cor (resumo; detalhe em DESIGN.md)

Papel `#F3EEE3`, tinta `#1E1B2E`, lavanda `#C9C3F5`, pêssego `#F5B48C` (texto escuro por cima), pêssego escuro `#9A4016` para texto, verde `#2f6b3a` para correções. Ponto da lente laranja `#FF5A1F` só no logótipo.
