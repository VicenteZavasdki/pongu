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
Mona Sans (variável, OFL), uma só família desde dez 2026. Título principal 680 a 112,5% e espaçamento -0.025em; títulos de página 620 a 105%; títulos de secção 550 a 105%; texto 400 a 100%; etiquetas a 100%. Ficheiro só com latim e largura 100 a 112,5% (158KB). Nenhum conjunto estilístico ligado. Espécimes em /type-specimen/ (noindex).

## Grelha
Largura máxima 1248px, margem 24px. Cada secção da página inicial tem forma própria (ver `design/direcao-2027.md`); as páginas interiores ainda usam duas colunas (1:2) até à fase 4. No telemóvel, composição desenhada à parte. Espaços em múltiplos de 4.

## Componentes
- Botão primário: `.cta` (contorno + disco laranja com seta).
- Botão secundário: `.cta.sec` (só contorno).
- Link textual: `.link` (sublinhado laranja).
- Etiqueta: `.etiqueta` (ponto laranja + texto pequeno).
- Processo numerado: `.processo`. Perguntas: `.faq`.
- Cabeçalho com menu móvel, rodapé, breadcrumbs nas páginas interiores.
