# Trabalho em ausência (11 dez 2026)

Ramo `prototipos-ausencia`. Nada vai para produção; tudo fica para revermos juntos.
Cada item: o que foi feito, link de preview/artefacto, o que precisa de decisão tua.

## Para rever quando voltares (por ordem)
1. Decisões D1-D5: https://claude.ai/artifact/G6n5b3uzfcnzGLwjBftqoc (desbloqueia quase tudo o resto)
2. Modelo de preço: https://claude.ai/artifact/21PVCWWqjEB3HatzCiGuF2
3. Preview com FAQ novas + teste no perfil: https://ausencia.pongu.pages.dev/menu-digital/ e /perfil-google/
4. Frase da marca: A https://ausencia-frase.pongu.pages.dev · B https://ausencia-frase-b.pongu.pages.dev · C https://ausencia-frase-c.pongu.pages.dev
5. Folheto A6: https://claude.ai/artifact/QcKQGrM6iFq4pzo1gMMPEG · Teste avulso: https://claude.ai/artifact/PinTeoDiCpbgz9xYJqShck
6. Formulário com campanha no link (commit ffaba56): rever o diff da API antes de aceitar.
Nada foi para produção nem para o main. Ramos locais `prototipos-ausencia` e `ausencia-frase` (o push foi bloqueado; pede-o se quiseres).

## Lista
- [x] 1. D1 a D4 (docs/funil/seo.md): rascunho de 2 respostas possíveis para cada decisão, num artefacto para escolheres.
- [x] 2. Protótipo das FAQ de /menu-digital/ e /perfil-google/ com as respostas dependentes de D2-D4 (variante A), em preview.
- [x] 3. Modelo de preço: página comparando "orçamento por escrito" vs "mensalidade" (como ficaria o texto do site em cada um).
- [x] 4. Revisão em telemóvel (`scripts/largura.js`) das páginas novas; registar problemas, corrigir só os óbvios.
- [x] 5. 3 alternativas para a frase da marca (provisória), respeitando DESIGN.md.
- [x] 6. Ideias novas (só escritas, não construídas).
- [x] 7. Teste "O seu perfil Google está completo?": 6 perguntas sim/não, resultado com o que falta e ligação ao contacto. Protótipo em artefacto.
- [x] 8. Folheto A6 para deixar nos restaurantes, com QR para /contacto/?origem=folheto. Protótipo HTML para imprimir.
- [x] 9. Variante da página inicial com a frase A no título, em preview separado (ramo ausencia-frase).
- [x] 10. Mensagem modelo para parceiros (secção 6.3 do seo.md), pronta a copiar.
- [x] 11. Lacuna: o formulário só aceita origem = recomendacao/parceiro/google/redes/outro/nao-dizer (src/data/contacto.ts:38). `?origem=folheto`, `teste-perfil` e `parceiro-nome` (seo.md 6.3) são ignorados. Protótipo: aceitar no link um valor escondido `campanha` (sem mudar as opções que o cliente vê), com teste em `npm test`. Só no ramo, sem deploy de produção.
- [x] 12. Página /perfil-google/ com o teste do item 7 embutido (preview).
- [x] 13. Revisão de texto das 7 respostas novas da FAQ contra as regras do DESIGN.md (secção Texto).
- [x] 14. Previews das frases B e C (ramos ausencia-frase-b e -c).
- [x] 15. Moldura de telemóvel em /menu-digital/ com pratos reais da Tasca.

## Registo
- 1 (16:50): artefacto das decisões D1-D5 com 2 opções cada e rascunho de texto: https://claude.ai/artifact/G6n5b3uzfcnzGLwjBftqoc (fonte em .prototipos/decisoes.html). Decide: escolher uma opção por decisão e colar o resumo no chat.
- 2 (16:51): FAQ com respostas variante A de D2-D4 (7 perguntas novas) em https://ausencia.pongu.pages.dev/menu-digital/ e /perfil-google/. Decide: confirmar D2-D4 no artefacto; se escolheres a variante B, ajusto o texto.
- 3 (16:52): comparação orçamento / mensalidade / misto, com o texto de cada frase do site: https://claude.ai/artifact/21PVCWWqjEB3HatzCiGuF2 (recomendo o misto). Decide: o modelo.
- 4 (16:54): scripts/largura.js em 360/390/412/1280 px, 16 páginas: nenhuma passa da largura. Nada a corrigir.
- 5 (16:55): 3 alternativas à frase da marca (plano-funil.md, secção 5). Decide: escolher uma ou misturar.
  - A (curta, para o título de /): "Tratamos do Google, do menu e das mensagens do seu restaurante, para não ter de pensar nisso. Em Amarante, com conversa à mesa."
  - B (proximidade): "Para restaurantes e pequenos negócios de Amarante: vamos ao seu negócio, vemos o que os clientes veem e pomos o Google, o menu e as mensagens em ordem."
  - C (resultado, sem números): "O cliente procura-o no Google e encontra o horário certo, o menu deste mês e uma resposta rápida. Nós tratamos disso, aqui em Amarante."
  - Nenhuma usa "conhecemos o setor por dentro" (depende de D1).
- 7 (16:57): teste de 6 perguntas sobre o perfil Google, com resultado e link para /contacto/?origem=teste-perfil: https://claude.ai/artifact/PinTeoDiCpbgz9xYJqShck. Decide: se entra no site (ex. /perfil-google/teste/) e se o valor "origem=teste-perfil" precisa de ser aceite pelo formulário.
- 8 (16:58): folheto A6 frente/verso com QR para /contacto/?origem=folheto: https://claude.ai/artifact/QcKQGrM6iFq4pzo1gMMPEG (para imprimir, abre .prototipos/folheto.html no navegador). QR confirmado a renderizar. Decide: texto, se aceitas "orçamento por escrito" (depende do modelo de preço) e o valor "folheto" no formulário.
- 9 (17:00): página inicial com a frase A no subtítulo (o H1 grande fica igual): https://ausencia-frase.pongu.pages.dev (ramo `ausencia-frase`, 1 commit). Decide: A, B, C ou a atual.
- 10 (17:01): mensagem modelo para parceiros (3 frases, seo.md 6.3). Troca [página] e [texto] pela linha da tabela do tipo de parceiro:
  > Olá, [nome]. Sou o Vicente, da Pongu: tratamos do Google, do menu e das mensagens de restaurantes e pequenos negócios de Amarante. Se fizer sentido para quem o segue, agradecia uma ligação para pongu.pt[página]?origem=[parceiro], com o texto "[texto]". E se algum cliente seu precisar, conte connosco.
- 13 (17:05): as 7 respostas novas da FAQ cumprem as regras de texto do DESIGN.md (sem travessões, sem preço, sem experiência atribuída, sem NIF; o build confirma). Única ressalva: a opção A de D1 no artefacto atribui-te trabalho numa churrasqueira; só entra se quiseres.
- 11 (17:08): commit ffaba56. Um link com `?origem=folheto` ou `?campanha=folheto` passa a chegar ao email interno como "Campanha: folheto", sem mudar as opções que o cliente vê. Só aceita a-z, 0-9 e hífen, até 40 caracteres; os testes cobrem os valores inválidos. `npm test` e o build passam. Limite: sem JavaScript, a campanha perde-se. Não está em nenhum preview com envio real. Decide: se avança (mexe na API do formulário; merece revisão tua).
- 12 (17:10): teste de 6 pontos embutido em /perfil-google/ só com CSS (contador de caixas marcadas, sem script): https://ausencia.pongu.pages.dev/perfil-google/#teste. Confirmado no navegador ("2 de 6 pontos certos"). Ressalva: fica ao lado de "O que fazemos", com a mesma forma (título à esquerda, lista à direita). O DESIGN.md pede formas diferentes; se entrar, mudo-lhe a forma.
- 14 (17:14): frases B e C em preview, para comparares as três no telemóvel. Decide: A, B, C ou a atual.
- 15 (17:25): em /menu-digital/ a moldura de telemóvel já existia, mas com barras cinzentas; agora mostra 3 entradas da Tasca com preços: https://ausencia.pongu.pages.dev/menu-digital/. Não é possível embutir a demonstração inteira, porque o CSP do site bloqueia iframes (frame-ancestors none). Decide: manter ou voltar às barras.
- Fim (22:52): alarme e bloqueio de suspensão desligados. Apresentação dos protótipos com animação por scroll: https://claude.ai/artifact/ALuVjqS1NWpdB23ViupUpd
- Decisões (22:58): D1 retirar, D2 Amarante/Porto/Vila Real, D3 do cliente, D4 página alojada pela Pongu, D5 PDF oficial. D1 aplicado em /sobre/, /restauracao/ e na frase da marca (description e llms.txt); D2 na FAQ do perfil; D5 citação confirmada no PDF.
