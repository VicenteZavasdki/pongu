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

## Composição

- **Cada secção tem forma própria (capas numeradas, blocos de cor, cartões a deslizar); nunca três secções seguidas com a mesma estrutura. O telemóvel tem composição própria, não a do computador empilhada.**
  Porquê: no telemóvel tudo ficava na mesma coluna e parecia a mesma coisa.
  <!-- 2026-12-10: "tá tudo parece que é a mesma coisa... no mobile tá tudo encaixado na mesma coluna" -->
- **Estilo "caderno de campo" (dez 2026): papel `#F3EEE3`, tinta `#1E1B2E`, marcador lavanda `#C9C3F5`, pêssego `#F5B48C`. Títulos e notas à mão em Fraunces, texto em IBM Plex Sans. O laranja `#FF5A1F` fica só no ponto da lente do logótipo.**
  Porquê: o Vicente escolheu a direção "Caderno de campo" e aprovou o protótipo ("adorei esse design").
  <!-- 2026-12-11 -->
- **O pêssego pode ocupar áreas grandes, no máximo um bloco por página, com texto escuro por cima.**
  Porquê: herdado da regra do laranja; tinta sobre pêssego dá 9,4:1.
- **Medidas (letra, espaço, raios, sombras, logótipo): seguir `design/medidas.md`, sempre pelos tokens de `:root`.**
  Porquê: o Vicente pediu "coerência no site todo, como regrinha".
  <!-- 2026-12-11: "faça uma teoria de como tudo se mede" -->
  <!-- 2026-12-10: "Sim para o laranja" -->

## Espaço

- **Painéis laterais e elementos `position: sticky` terminam pelo menos 128px antes do rodapé.**
  Porquê: encostados ao rodapé parecem desproporcionais.
  <!-- 2026-12-06: "o quadrado que ficou do lado encosta no footer e parece desporprocional" -->

- **Espaçamentos (padding, margin, gap) sempre em múltiplos de 4px.**
  Porquê (inferido): um ritmo regular faz o site parecer desenhado, e não montado ao acaso. Verificado pelo sloplint do Hallmark (gate 24b), fora do build.
  <!-- 2026-12-07: escolheu "9 + travessões e espaçamento" na auditoria Hallmark -->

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

- **Nunca usar travessão (– ou —) no texto visível. Usar vírgula, dois pontos, ponto final ou "às" em intervalos ("das 12h às 15h").** Exceção: o sufixo " — Pongu" do `<title>` (Base.astro depende dele). Verificado no build por `scripts/verificar-privado.mjs`.
  Porquê (inferido): o travessão é uma marca típica de texto gerado por IA.
  <!-- 2026-12-07: escolheu "9 + travessões e espaçamento" na auditoria Hallmark -->

## Conteúdo

- **Em demonstrações antes/depois (ex.: a Tasca do Exemplo), o "antes" fica idêntico ao original; só o "depois" muda.**
  Porquê: se o "antes" muda, a comparação deixa de ser honesta.
  <!-- 2026-12-06: "tem que deixar do jeito antigo certinho para gente fazer o interruptor" -->
