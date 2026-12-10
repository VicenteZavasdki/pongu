# Fase 3: fonte variável (`exp-fonte`)

Data: 10 dez 2026. Mudança testada (`experimentos/exp-fonte.patch`): trocar `@fontsource/space-grotesk` (400, 500 e 600) por `@fontsource-variable/space-grotesk` (`wght.css`). Mais nada mudou.
Medição: Lighthouse 13.8.0, perfil telemóvel. Corridas alternadas `exp-atual` → `exp-fonte`, para as duas versões terem a mesma rede. 5 válidas por página (até 2 tentativas por corrida).

| Página | Variante | Perf. | LCP mediana [5 corridas] | CLS [5 corridas] | TBT | Fontes | Total |
|---|---|---|---|---|---|---|---|
| `/` | atual | 100 | 996 ms [997, 1024, 987, 993, 996] | 0,015–0,027 em todas | 36 ms | 41,6 KB | 65,5 KB |
| `/` | fonte | 100 | 992 ms [972, 992, 988, 1005, 994] | 0,015–0,027 em todas | 25 ms | **22,6 KB** | **46,3 KB** |
| `/contacto/` | atual | 100 | 940 ms [940, 944, 939, 959, 938] | 0 em todas | 20 ms | 40,5 KB | 68,4 KB |
| `/contacto/` | fonte | 100 | 953 ms [930, 1010, 953, 962, 939] | 0 em todas | 17 ms | **22,1 KB** | **49,8 KB** |

## Veredito
- **Critério de sucesso não cumprido.** O LCP não baixou dos 900 ms; ficou igual (diferença ≤ 13 ms, dentro do ruído).
  A hipótese da Fase 2 estava **errada**: o LCP mais baixo do protótipo Svelte vinha de outra coisa (o desenho da página inicial é diferente), não da fonte.
- **Ganho real:** −19 KB de fontes por visita, **−29% no peso total** da página, sem custo em JS nem em código (4 linhas mudadas).
- **CLS na página inicial (0,015–0,027) aparece nas duas versões.** A causa é a figura "Antes / Com a Pongu" (`figure.ficha`), que mexe quando a fonte carrega (`Web font loaded`). Está abaixo do limite "bom" de 0,1, mas não é zero.
- O CLS de 0,098 visto no contacto na Fase 2 **não se repetiu** em 10 corridas. Fica como ocasional, sem causa provada.

## Recomendação
Integrar a fonte variável: poupa peso e não piora nada. Não melhora a velocidade percebida.
Próximo alvo: o salto da `figure.ficha` (reservar altura, ou `size-adjust` na fonte de reserva).
