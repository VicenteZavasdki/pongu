# Plano: novo design e melhoria contínua do site

Decidido pelo Vicente a 10 dez 2026: focar no site (design, SEO, telemóvel). Visitas, preço e conselho ficam adiados.
Acompanhamento: GitHub Issues no milestone **Novo design**, uma issue por fase. Cada fase só começa depois de o Vicente aprovar a anterior.

## Regras que o plano não muda
DESIGN.md e `design/identidade.md` continuam a valer: um só pedido de contacto no primeiro ecrã, espaços em múltiplos de 4, sem travessões, sem preço fixo, logótipo palavra, "antes" da Tasca idêntico ao original.
Duas regras de `identidade.md` vão ser postas em causa e precisam de decisão (fase 1): laranja "nunca em áreas grandes" e secções sempre em duas colunas 1:2.

## Referências
Imagens guardadas só localmente em `founder/referencias/` (trabalho de terceiros, não vai para o repositório público).
- Fotógrafo de rua (fundo preto): título enorme sobreposto a uma foto, secções com número grande.
- Revista de ciência (fundo escuro): grelha com linhas visíveis, cada secção com composição própria.
- Taiga: cada secção é um "mundo" (imagem cheia, branco, mapa).
- lab.: blocos laranja em fundo claro, composição própria no telemóvel.
- Halvo, https://pin.it/55wEDnS8X (vídeo): fita de capturas que atravessa o título e se abre em leque com o scroll; palavras que se destacam uma a uma.
- MachinaFusion, https://pin.it/3jI9r8Npr (vídeo): duas imagens entram pelos lados até ao título; números que aparecem um a um; frase gigante que desliza na horizontal e ganha cor.
- The Little Vanity, https://pin.it/4L8XGr3tX (vídeo): cada ecrã é uma "capa" numerada (*01 a *06); título desliza e fotos entram por cima das letras.

## Diagnóstico de partida (10 dez)
- SEO técnico completo; o build já verifica título, descrição, canonical, H1, alt e links internos.
- Telemóvel: sem scroll lateral, mas a página inicial tem 4769px a 390px, todas as secções têm a mesma forma (título, texto, lista com filetes) e a ficha da Tasca só aparece depois de um ecrã de texto.

## Fases

### 0. Fechar o que está feito
Commit no `main` (depois de `git fetch`): títulos de pesquisa, verificação de SEO no build, abas da ficha a 44px.
Feito quando: está no `main` remoto e `npm run build` passa.

### 1. Direção visual
Documento curto (`design/direcao-2027.md`) com tipografia, escala, uso do laranja, grelha e composição por secção, a partir das referências. Decidir as duas regras em causa.
Feito quando: o Vicente aprova a direção e DESIGN.md/identidade.md ficam atualizados.

### 2. Protótipo da página inicial
Num ramo à parte, com capturas a 390 e 1280px.
Feito quando, no telemóvel (390px):
- cada secção tem forma própria (não três listas seguidas);
- a ficha da Tasca aparece no primeiro ecrã;
- a página é claramente mais curta que 4769px;
- alvos de toque com 44px ou mais (medido no navegador);
- sem scroll lateral (`scripts/largura.js`);
- o Vicente aprova.

### 3. Movimento
Três movimentos, só na página inicial: fichas da Tasca em leque com o scroll, palavras que ganham cor numa frase, secções numeradas como "capas".
Antes de escrever: confirmar o suporte de animações ligadas ao scroll no Safari do iPhone; prever versão parada quando não houver suporte e com "reduzir movimento".
Feito quando: funciona no Chrome e no Safari do iPhone (ou cai na versão parada sem partir nada) e o Vicente aprova.

### 4. Páginas interiores
Aplicar o sistema a O que fazemos, Como trabalhamos, Restauração, Projetos, Sobre e Contacto.
Feito quando: todas passam o critério de telemóvel da fase 2.

### 5. Intenções de pesquisa e texto
Mapa simples de pesquisas por página; títulos e descrições das páginas que faltam (Sobre, Projetos, Menu digital).
Feito quando: cada página pública responde a uma pesquisa concreta, escrita no mapa.

### 6. Verificação automática no GitHub
GitHub Action que corre `npm run build && npm test` em cada PR e push para `main` (outras sessões também fazem commit no `main`).
Feito quando: um PR mostra a verificação verde ou vermelha.

### 7. Publicar
Preview, revisão no telemóvel do Vicente, depois produção com `/publicar`.
Feito quando: pongu.pt tem o novo design.

### 8. Search Console e Bing Webmaster Tools (Vicente)
Registar o site e enviar o sitemap. Precisa da conta do Vicente.
Feito quando: os dois mostram o sitemap lido.
