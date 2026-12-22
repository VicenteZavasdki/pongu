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
- **Estilo "A lente" (dez 2026): três cores, as do símbolo. Papel `#F4F1EA`, tinta `#14110F` e o laranja do ponto `#FF5A1F`, em faixas a toda a largura. Sobre laranja o texto é sempre tinta (6:1), nunca branco. `.laranja` e `.preto` redefinem os tokens da zona; não escrever cores à mão.**
  Porquê: o laranja e a lente são a única coisa que só a Pongu tem. Gradientes, vidro, grão e papel com serifas há em todo o lado.
- **Entrada (`Entrada.astro`): a câmara entra pelo ponto do símbolo e o ponto é a página. Só na página inicial, uma vez por sessão, 2,4 s, qualquer gesto salta, não aparece com "reduzir movimento" nem sem JS.**
- **Gancho da página inicial: uma situação que o dono reconhece, nunca uma frase sobre a Pongu. "No Google, aberto. À porta, fechado." O topo tem só quatro coisas: a frase, uma linha, um botão e a vila. Nada de cartões, exemplos fictícios ou segunda história: o Vicente chamou-lhe "muita informação no mesmo lugar".**
  <!-- 2026-12-13: "queria melhorar o nosso design e o hook" -->
- **O traço desenhado (risco, círculo, visto) só aparece onde a Pongu corrige algo.** Nunca como enfeite.
- **Letra: Familjen Grotesk nos títulos (grandes e apertados), IBM Plex Sans no texto, IBM Plex Mono em rótulos e números.**
- **Os retângulos redondos usam squircle (`corner-shape:superellipse(1.5)`, curvatura contínua G2, "a curva da Apple"), nunca o canto circular simples: pedido do Vicente. A lista está no fim de `global.css`.**
- **Uma só família de formas em todo o site (dez 2026): painéis de 36px com squircle, botões e respostas em cápsula, a cena assente no fundo do painel. O círculo é só a lente e o "o" do logótipo; o arco, só a porta e o rodapé. Nenhuma secção pode misturar peças de famílias diferentes (cantos retos, círculos soltos, linhas de tabela). Sem sombras.**
  Porquê: do teste com linhas, círculos e painéis retos, o Vicente disse que parecia "um quebra-cabeça com peças diferentes". Os três painéis retos de antes foram refeitos por isso.
- **Cada página fecha com a sua própria frase (`<Fim titulo>`) e abre no seu tom (`<Interior tom>`: laranja, preto ou papel). Nunca a mesma frase de fecho em duas páginas.**
- **A barra são cinco tabuletas penduradas no topo, uma por letra de `pongu`, como a da tasca nas ilustrações, mais uma que diz "Menu". No telemóvel, ao rolar fica só "Menu", à direita, e o balão "Falar connosco" passa para baixo, ao alcance do polegar: leva o assunto da página e esconde-se quando há outro pedido à vista. Cada uma baloiça e deixa cair o nome da sua página; o clique abre o menu com essa página acesa. Sobre zonas pretas as placas passam a papel. Ao abrir, cada letra voa para a linha da página que começa por ela: Projetos, O que fazemos, Nós, Google e menu, Uma conversa. Nomes e subpáginas em `src/data/paginas.ts`.** O Vicente escolheu misturar "Tabuleta" e "Cinco portas" (2026-12-22).
  Porquê: escolha do Vicente. Rejeitou a versão com as letras e os nomes em linha na horizontal ("ficou horrível").
- **Ilustração: serigrafia plana só nas três tintas (papel, tinta, laranja), sem texto, com o fundo exato da zona e assente na base do bloco. Cada página tem a sua, em `src/assets/cenas/`, e a mesma tasca e as mesmas pessoas voltam em todas. Nunca com ar de fotografia de um cliente real, nem monumentos de Amarante gerados.**
- **`Cena.astro`: a lente da Pongu passa pela tasca fechada e volta à porta. Parada, tem de mostrar ao mesmo tempo a falha (cliente à porta fechada) e a solução (dentro da lente): sem isso o Vicente não percebeu a cena. Com o rato, quem visita segura a lente. As duas imagens têm de estar alinhadas ao píxel.**
- **Os três painéis da página inicial (frase, pergunta, cápsulas, cena) são "a melhor parte": não mexer.**
- **Formulário de contacto: uma pergunta de cada vez, dentro do cabeçalho, com as cápsulas dos painéis. Dois toques e três campos (nome, negócio, telemóvel ou email). Nada de cartões de resumo, frases para completar ou campos opcionais: "muita informação". Não voltar a pedir prazo ou tipo de negócio no site.**
- **O fecho (`Fim.astro`) tem só a frase, o botão e "A primeira conversa é gratuita". O protagonista é a cena.**
- **Animações só com `transform` e `opacity`. O menu não usa view transitions: no Firefox paravam a página 400 ms.**
  Porquê: o Vicente estranhou tanto espaço vazio; quem chega por partilha ou por um link tem de perceber para quem é sem ler tudo. A imagem de partilha (`pongu-og.png`) usa a mesma cena.
- **Rodapé: a vila do topo, agora com a tasca aberta e o cliente a entrar; no chão dela, a palavra `pongu` de ponta a ponta feita da mesma pedra das casas, com o nome de cada página por cima da sua letra. A página começa com a falha e acaba com ela resolvida. Nunca voltar às quatro colunas de links nem à curva grande: "não encaixa com o resto".**
- **Sem etiqueta por cima do título da página inicial ("Restaurantes e pequenos negócios · Amarante"): o Vicente mandou tirar.**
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
- **Nunca mostrar um preço fixo. Dizer "primeira conversa gratuita" e "orçamento por escrito", que vem dentro da proposta: são o mesmo documento, não dois.**
  Porquê: o preço é orçamentado caso a caso.
  <!-- "A primeira conversa é grátis? Sim… E o preço é orçamentado" -->

- **Nunca usar travessão (– ou —) no texto visível. Usar vírgula, dois pontos, ponto final ou "às" em intervalos ("das 12h às 15h").** Exceção: o sufixo " — Pongu" do `<title>` (Base.astro depende dele). Verificado no build por `scripts/verificar-privado.mjs`.
  Porquê (inferido): o travessão é uma marca típica de texto gerado por IA.
  <!-- 2026-12-07: escolheu "9 + travessões e espaçamento" na auditoria Hallmark -->

## Conteúdo

- **Em demonstrações antes/depois (ex.: a Tasca do Exemplo), o "antes" fica idêntico ao original; só o "depois" muda.**
  Porquê: se o "antes" muda, a comparação deixa de ser honesta.
  <!-- 2026-12-06: "tem que deixar do jeito antigo certinho para gente fazer o interruptor" -->
