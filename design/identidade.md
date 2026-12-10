# Pongu — identidade

## Paleta (tirada do site, verificada em captura)
| Papel | Valor | Uso |
|---|---|---|
| Fundo | `#F4F1EA` marfim | domina todas as páginas |
| Superfície | `#FDFBF7` | campos de formulário |
| Texto | `#111111` | títulos e corpo |
| Texto secundário | `#55504A` | legendas, apoio (contraste 7,4:1 no fundo) |
| Destaque | `#FF5A1F` laranja Pongu | discos dos botões, pontos, sublinhados e, desde dez 2026, blocos grandes (uma secção por página, texto preto por cima, nunca branco) |
| Destaque como texto | `#BF3A06` | números e marcadores em texto (contraste AA) |
| Linhas | `#111` a 12% | separadores |

## Tipografia
Space Grotesk, pesos 400 (corpo), 500 (títulos), 600 (botões). Títulos até 96px; corpo 16–20px; legendas 13–14px.

## Grelha
Largura máxima 1248px, margem 24px. Cada secção da página inicial tem forma própria (ver `design/direcao-2027.md`); as páginas interiores ainda usam duas colunas (1:2) até à fase 4. No telemóvel, composição desenhada à parte. Espaços em múltiplos de 4.

## Componentes
- Botão primário: `.cta` (contorno + disco laranja com seta).
- Botão secundário: `.cta.sec` (só contorno).
- Link textual: `.link` (sublinhado laranja).
- Etiqueta: `.etiqueta` (ponto laranja + texto pequeno).
- Processo numerado: `.processo`. Perguntas: `.faq`.
- Cabeçalho com menu móvel, rodapé, breadcrumbs nas páginas interiores.
