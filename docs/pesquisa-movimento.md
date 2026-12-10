# Pesquisa: movimento ao scroll na página inicial (dez. 2026)

## Suporte de `animation-timeline: view()/scroll()`
- Safari iOS e macOS: 26.0 (WebKit, Safari 26).
- Chrome desktop: 115. Chrome Android: o caniuse indica a versão atual (158) como suportada.
- Firefox: 159 (o caniuse marca como suportado; antes estava atrás de flag).
- Cobertura global segundo o caniuse: ~90 %. Os restantes ~10 % são sobretudo iOS < 26.
- Fontes: https://caniuse.com/mdn-css_properties_animation-timeline_view ;
  notas do Safari 26: https://webkit.org/blog/ (artigo "WebKit features in Safari 26.0").

## Decisão: CSS puro com `@supports`, sem script
- Encaixa no CSP estrito: zero JS e zero estilos inline. Basta uma folha `.css` normal.
- Sem suporte, o estado final fica estático e legível (cartas abertas, frase já colorida).
- Um IntersectionObserver só dá "entrou/saiu", não o progresso contínuo. Para as cartas
  e as palavras seria preciso scroll listener + estilos por JS, o que choca com o CSP.
  Só vale a pena se os dados mostrarem muito tráfego iOS < 26.

## Os 3 efeitos
1. Cartas em leque: `animation-timeline: view(); animation-range: entry 20% cover 50%;`
   com keyframes de `transform: rotate() translate()` a partir de 0.
   Valor base (sem suporte) = leque aberto.
2. Palavras a ganhar cor: cada palavra num `<span>` com `animation-timeline: view()` e
   um `animation-range` desfasado (ex.: classes `.p1`..`.p8`, sem `style=""` inline).
   Animar `opacity` de uma camada de cor por cima, ou `color` (repinta, mas é texto
   curto, custo aceitável). Base = cor final.
3. Capas: `position: sticky; top: 0` em cada secção numerada, com fundo opaco e `z-index`
   crescente. Funciona em todo o lado sem animação. Opcional: escurecer a capa de baixo
   com `opacity` num pseudo-elemento ligado a `view()`.

## Esqueleto
```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .carta { animation: leque linear both; animation-timeline: view();
             animation-range: entry 20% cover 50%; }
  }
}
```

## Regras
- Só `transform` e `opacity` (compositor). Nada de `top/left/width/height/filter/box-shadow`.
- `prefers-reduced-motion: reduce` → mostra o estado final, sem animação (o sticky fica).
- `will-change` só nos elementos animados, não global.
- Testar no telemóvel com `/verificar-telemovel` (sticky + `overflow` no pai quebra o sticky).
