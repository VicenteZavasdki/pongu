# DESIGN.md — regras de gosto da Pongu

Regras que vieram de correções do Vicente. Valem para qualquer página ou componente novo. Identidade completa em `design/identidade.md`.

## Marca

- **O logótipo é a palavra `pongu` com o "o" desenhado como lente (anel preto + ponto laranja `#FF5A1F`). Nunca voltar a pôr um símbolo separado ao lado da palavra.** Ficheiros: `public/brand/pongu-logo-claro.svg`, `-escuro.svg`, `pongu-icone.svg` (só a lente).
  Porquê: mais limpo, e é uma marca só.
  <!-- 2026-12-06: escolheu "Palavra" entre Lente / Palavra / Carimbo -->

## Interação

- **No primeiro ecrã de cada página há um único pedido de contacto visível. O botão "Contacto" da barra do topo conta; os restantes CTAs ficam abaixo da dobra.**
  Porquê: três botões de contacto sem fazer scroll incomodam o Vicente.
  <!-- "na pagina principal sem scrollar ja temos tres botoes de contacto e isso me incomoda" -->

## Espaço

- **Painéis laterais e elementos `position: sticky` terminam pelo menos 128px antes do rodapé.**
  Porquê: encostados ao rodapé parecem desproporcionais.
  <!-- 2026-12-06: "o quadrado que ficou do lado encosta no footer e parece desporprocional" -->

## Texto

- **Nunca mostrar o NIF nem o nome completo do fundador. Assinar sempre "Vicente, fundador".** Exceção: `/privacidade/` e `/termos/` identificam o responsável (obrigação legal). Verificado no build por `scripts/verificar-privado.mjs`.
  Porquê: privacidade — o site é de uma pessoa só.
  <!-- "tirar o nif… e o meu nome inteiro" -->
- **Nunca atribuir ao Vicente experiência que ele não tem. Na dúvida, perguntar antes de escrever.**
  Porquê: não é verdade, e a marca promete honestidade.
  <!-- "Coordenação de equipes, eu nunca coordenei equipes" -->
- **Nunca mostrar um preço fixo. Dizer "primeira conversa gratuita" e "orçamento por escrito".**
  Porquê: o preço é orçamentado caso a caso.
  <!-- "A primeira conversa é grátis? Sim… E o preço é orçamentado" -->

## Conteúdo

- **Em demonstrações antes/depois (ex.: a Tasca do Exemplo), o "antes" fica idêntico ao original; só o "depois" muda.**
  Porquê: se o "antes" muda, a comparação deixa de ser honesta.
  <!-- 2026-12-06: "tem que deixar do jeito antigo certinho para gente fazer o interruptor" -->
