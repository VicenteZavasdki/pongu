# Especificação SEO: /perfil-google/, /menu-digital/ e reforço de /como-trabalhamos/

Data da pesquisa: 10 dez 2026. Só especificação: nenhum ficheiro do repositório foi alterado.
Sem preços, sem travessões no texto visível (único travessão permitido: o sufixo " — Pongu" do `<title>`, posto pelo `Base.astro`), nunca atribuir ao Vicente experiência que ele não tenha, assinatura "Vicente, fundador".

## 0. O que ficou apurado (e o que não)

### Mecânica do site que condiciona a spec
- `Interior.astro`: o H1 é a prop `title`; o `<title>` é `seo` + " — Pongu"; a migalha repete `title`. Logo, "title" abaixo = H1, e "title SEO" = prop `seo`. Total do `<title>` dentro de 60 caracteres (regra do `docs/mapa-pesquisa.md`).
- O `Base.astro` gera `canonical` a partir de `Astro.url.pathname` (sem query), por isso `?area=` e `?origem=` não criam URLs duplicadas no índice.
- O `Interior` não repassa `noindex` ao `Base` (o `Base` suporta). Preciso só se se escolher a opção B da secção 4.
- `src/pages/sitemap.xml.ts` tem lista fixa de páginas e `llms.txt.ts` lista páginas à mão: as duas páginas novas têm de ser acrescentadas aos dois.
- Valores válidos de `area` (de `src/data/contacto.ts`): `presenca`, `comunicacao`, `reservas`, `organizacao`, `processos`, `nao-sei`. O parâmetro do link é `area` (singular); o campo do formulário é `areas` (várias opções). O pré-preenchimento (F1 do `docs/plano-funil.md`) ainda não existe: os links podem ser postos já, só passam a ter efeito com o F1. `negocio` aceita `restauracao`, `comercio`, `servicos`, `outro`.
- A "prova" que existe hoje no site é só uma: a demonstração "Tasca do Exemplo" (restaurante fictício). `/projetos/` diz "Ainda não há projetos de clientes publicados". Não há avaliações, nem casos, nem números. As páginas novas não podem sugerir o contrário.

### Dados de procura em português
Não consegui dados de volume. WebSearch não dá volumes e não tenho acesso a Search Console nem Google Keyword Planner/Trends. Os termos abaixo são hipóteses de vocabulário, tiradas do português dos textos de ajuda do Google (pt) e de páginas portuguesas e brasileiras que apareceram nas pesquisas. Nenhum número de pesquisas é afirmado. A validação faz-se com o Search Console (secção 6.2) e, se o Vicente quiser, com o Planeador de Palavras-chave do Google Ads (conta gratuita, dá intervalos).

Observações de vocabulário (português de Portugal):
- O Google em pt usa "Perfil da Empresa" (nome oficial atual; antes "Google Meu Negócio", no Brasil, e "Google O Meu Negócio" em pt-PT). Botões em pt-PT: "Ler críticas", "Responder". Os donos dizem "avaliações", o Google diz "críticas": usar as duas, "avaliações" como termo principal.
- "ementa" (pt-PT) vs "menu" vs "carta": o site já usa "menu digital"; usar "menu digital" no título e H1, "ementa" e "carta" no corpo e nas perguntas. Evitar "cardápio" (brasileiro). "Código QR" no corpo, "QR code" quando for a forma que as pessoas escrevem.
- "preçário"/"lista de preços" é o termo legal e do consumidor (DECO, DGC).

Hipóteses de pesquisa, perfil Google (não medidas): "perfil da empresa google", "google o meu negócio", "como aparecer no google maps restaurante", "adicionar restaurante ao google maps", "reivindicar empresa no google", "alterar horário no google maps", "horário feriado google maps", "responder a críticas google", "avaliações google restaurante", "restaurante aparece encerrado no google", "ficha google restaurante".

Hipóteses de pesquisa, menu digital (não medidas): "menu digital restaurante", "ementa digital", "carta digital restaurante", "menu qr code restaurante", "código qr ementa", "como fazer menu digital restaurante", "menu digital para telemóvel", "qr code substitui ementa em papel", "lista de preços restaurante obrigatória", "alergénios ementa obrigatório", "adicionar menu ao google maps".

Perguntas reais dos donos: não encontrei fóruns ou grupos portugueses de donos de restaurantes com estas perguntas (a pesquisa devolveu sobretudo fornecedores de software e artigos brasileiros). As perguntas das secções 1.5 e 2.5 vêm de (a) a documentação oficial do Google sobre o que o dono controla, (b) o guia da DGC/AHRESP sobre preços e alergénios, (c) as situações já descritas em `/restauracao/` e (d) o `docs/plano-funil.md` ("quanto tempo demora", "preciso de mudar de sistema?"). São perguntas prováveis, não perguntas medidas. As respostas só podem usar factos com fonte ou factos já no site.

### Factos com fonte primária que as páginas podem usar
Perfil Google:
- Classificação local assenta em relevância, distância e destaque (popularidade, ligada a links de outros sites e ao número de avaliações). Dados "completos e precisos" aumentam a hipótese de aparecer. "Não há como solicitar ou pagar por uma classificação local melhor no Google." (Google, "Efetue a gestão da sua empresa", pt)
- Adicionar ou reivindicar é gratuito; a verificação é necessária para o perfil aparecer na Pesquisa e no Maps; se o perfil já estiver verificado por outra pessoa, pede-se a propriedade. (Google, "Adicionar ou reivindicar o seu Perfil da Empresa")
- Nome: o nome real da loja, como na montra/site/papelaria; proibidos slogans, descrições do serviço, localização, horários, telefones, URLs, maiúsculas totais. Categorias: o mínimo possível, "This business IS a", nunca como palavras-chave. Horários: horários normais do atendimento ao público, com horários especiais para feriados; negócios só por marcação não devem indicar horário. Descrição: sem promoções, preços ou links. (Google, "Guidelines for representing your business on Google")
- Críticas: pode-se pedir críticas genuínas, mas é proibido oferecer incentivos (pagamento, desconto, brindes), pedir só a clientes satisfeitos, pressionar no local ou pedir número fixo de críticas. Críticas negativas respeitosas são permitidas. (Google, "Prohibited & restricted content")
- Menu: o editor de menu ("Editar menu") e o campo "Menu ou link de serviços" em Contactos; alterações podem demorar 24 a 48 h a aparecer; o Google pode transcrever dados de menu do site (o dono pode editar ou recusar); menus só com "pratos populares" não devem ser enviados. (Google, "About the menu editor"; guidelines acima)

Menu digital:
- Um código QR não substitui a lista de preços: "listas apenas acessíveis por via digital, por exemplo através de QR Code, não substituem a lista em formato físico" (Guia de Regras e Boas Práticas na Restauração e Bebidas, DGC e AHRESP, 2023, citado pelo Montepio). Lista à entrada e no interior, em português (pode ter outras línguas), com todos os pratos e bebidas, incluindo couvert. NOTA: não abri o PDF do guia; a frase vem de um artigo secundário que cita o guia. Confirmar a redação no PDF (portugal.gov.pt, DGC ou AHRESP) antes de publicar.
- Alergénios: Regulamento (UE) 1169/2011, complementado em Portugal pelo Decreto-Lei 26/2016. Não encontrei fonte oficial sobre se um menu digital cumpre a obrigação; não afirmar. Dizer só que a informação é responsabilidade do restaurante e que o menu digital tem lugar para a mostrar.
- Dados estruturados: Google recomenda `menu` (URL) e `servesCuisine`, `openingHoursSpecification` em `Restaurant`/`LocalBusiness`; obrigatórios só `name` e `address`. Isto aplica-se ao site do restaurante, não ao site da Pongu.
- FAQ rich results: o Google deixou de mostrar (a partir de 7 mai 2026, segundo a própria página). O `FAQPage` JSON-LD não traz benefício visível; manter a FAQ visível (`<details>`) e não depender do JSON-LD. O de `/como-trabalhamos/` pode ficar (inofensivo); nas páginas novas não acrescentar.

Boas práticas de SEO local e de conteúdo (Google Search Central):
- Título único por página, claro e conciso; o Google reescreve títulos vagos, repetidos ou que não batam com o H1; marca no fim, separada. Descrição única, curta, com os pontos relevantes (o Google usa-a só às vezes). Links internos com texto descritivo; é por links que o Google descobre páginas. Palavras no URL têm "hardly any effect" além das migalhas. Alterações podem levar de horas a meses a refletir-se.
- Conteúdo "people-first": dizer quem escreve e porquê, mostrar experiência de primeira mão, ter um foco claro, evitar conteúdo feito sobretudo para atrair pesquisas, não mudar datas para parecer fresco.

## 1. Página nova: /perfil-google/

- Ficheiro: `src/pages/perfil-google.astro`. URL final: `https://pongu.pt/perfil-google/`.
- `title` (H1): Perfil da Empresa no Google
- `seo` (title SEO): `Perfil no Google para restaurantes em Amarante` (46 + 8 do sufixo = 54)
- `description` (meta, 154): `Horário, menu, fotografias e críticas no Google e no Maps. Revemos o perfil do seu restaurante em Amarante, Porto e Vila Real. Primeira conversa gratuita.`
- `intro` (lead): `É a ficha que aparece no Google e no Maps quando alguém procura o seu restaurante: horário, telefone, menu, fotografias e críticas. Quando está desatualizada, o cliente decide por ela, antes de falar consigo.`
- `oferta`: reutilizar a de `/restauracao/` ("A primeira conversa é gratuita e pode ser no seu restaurante... orçamento por escrito, feito à medida.") Texto, não botão: o único pedido de contacto no primeiro ecrã continua a ser o da barra do topo.
- Intenção principal: perfil da empresa google restaurante Amarante (e variantes da lista de hipóteses). Extensão: 600 a 800 palavras visíveis, escritas por pessoa (o plano pede mais de 500).

### 1.1 Estrutura (cada secção com forma própria, nunca três seguidas iguais; só um bloco laranja)
1. Cabeçalho (Interior): H1 + intro + oferta.
2. H2 "O que o cliente vê" (capas numeradas 01 a 05, como `/o-que-fazemos/`): 01 horário e horários especiais; 02 telefone e como chegar; 03 menu; 04 fotografias; 05 críticas e respostas. Um parágrafo curto a seguir: o Google ordena pela relevância, a distância e o destaque, e dados completos e corretos ajudam; "ninguém pode pagar para aparecer primeiro" (fonte: página "Efetue a gestão da sua empresa").
3. H2 "Onde costuma falhar" (cartões a deslizar no telemóvel, no computador grelha 2 a 2): horário de feriado por atualizar; ficha criada pelo Google ou por outra pessoa e nunca reivindicada; menu ou preços antigos; críticas sem resposta; nome com palavras a mais (risco de suspensão, regra do Google). Cada cartão: o que acontece, porque custa, o que se faz (mesma estrutura de `/restauracao/`). Ligação ao caso "Horários desatualizados no Google" de `/restauracao/`.
4. H2 "O que fazemos" (formato "O que inclui" / "Objetivo" de `/o-que-fazemos/`): reivindicar e verificar a ficha, ou pedir a propriedade se estiver noutra conta; confrontar os dados com a realidade (nome, morada, telefone, horário, categoria); horários normais e especiais; menu (editor do Google ou ligação para o menu online, ver `/menu-digital/`); fotografias; escrever propostas de resposta às críticas, que o dono aprova antes de serem publicadas; combinar quem atualiza e quando. Objetivo: o cliente encontra informação certa no Google.
5. H2 "O que não fazemos" (bloco laranja, texto preto, é o único laranja da página): não prometemos posição no Google; não comprámos nem oferecemos nada em troca de críticas; não pedimos críticas só a quem ficou satisfeito (o Google proíbe, citar a regra); nada avança sem a sua aprovação (já é frase do site). Cada afirmação tem de ser regra do Google ou frase já existente no site.
6. H2 "Prova" (ver 1.3).
7. H2 "Perguntas frequentes" (`<details>`, como em `/como-trabalhamos/`).
8. `Fim` com passo seguinte: "Seguinte: o menu" → `/menu-digital/`, mais o contacto (ver 1.4).

### 1.2 Perguntas a responder (FAQ), com limites de resposta
1. O que é o Perfil da Empresa no Google? Resposta: a ficha gratuita do Google, antes chamada Google Meu Negócio, que aparece na Pesquisa e no Maps.
2. O meu restaurante já aparece no Google sem eu ter feito nada. Posso mandar nele? Sim, reivindicando a ficha; se estiver verificada por outra pessoa, pede-se a propriedade (Google).
3. Custa alguma coisa estar no Google? Adicionar ou reivindicar é gratuito (Google). Sobre o nosso trabalho: usar a resposta padrão de `faq` em `src/data/conteudo.ts` ("Quanto custa?"), sem valores.
4. Como mudo o horário nos feriados? Horário especial no perfil (Google); explicar a diferença para o horário normal; combinar quem o faz.
5. Posso pagar para aparecer em primeiro? Não: o Google diz que não há como solicitar ou pagar por uma classificação local melhor.
6. Posso responder a uma crítica má? Sim. Críticas negativas respeitosas são permitidas e o Google não as retira só por serem más; só as que violam as regras podem ser denunciadas (limitar a isto, não encontrei texto oficial sobre o processo de denúncia).
7. Posso pedir críticas aos clientes? Sim, genuínas. Não pode oferecer descontos ou brindes, pedir só a quem gostou, pressionar no local nem pedir um número fixo (Google).
8. O que pode ter o nome do perfil? O nome real do restaurante, como na porta e no site; sem slogan, localização, horário ou descrição do serviço (Google).
9. Posso pôr a ementa no Google? Sim: editor de menu ou ligação ao menu online; as alterações podem demorar 24 a 48 horas (Google). Link para `/menu-digital/`.
10. Preciso de site para ter perfil? Não afirmar. Responder só: o perfil mostra o essencial; o menu como página web permite ligar a ficha ao menu e o Google pode ler dados do site para o menu (Google). Se o Vicente quiser afirmar mais, tem de ser confirmado na documentação.
11. Garantem mais clientes? Frase do site: "Não garantimos resultados. Avaliamos com honestidade o que mudou e o que ainda pode ser feito."
12. O perfil fica meu? Só responder depois de o Vicente decidir (secção 5, decisão D3). Se não houver decisão, omitir a pergunta.
Sem FAQPage JSON-LD (sem benefício desde 7 mai 2026).

### 1.3 Prova a usar
- Regras e documentação do Google, com ligação à fonte em cada facto verificável (as ligações da lista de fontes), em texto de ligação descritivo, não "clique aqui".
- A demonstração "Tasca do Exemplo" só como exemplo do que o cliente vê no menu, sempre rotulada "demonstração conceptual, restaurante fictício".
- O método de `/como-trabalhamos/`.
- Proibido: avaliações, depoimentos, números ("X% mais..."), logótipos de clientes, "já ajudámos", "conhecemos o setor por dentro" ou qualquer experiência atribuída ao Vicente. `/restauracao/` e `/sobre/` já têm frases desse tipo: não copiar para as páginas novas e perguntar ao Vicente (D1) se se mantêm. Quando houver um cliente real com antes/depois e autorização, entra aqui e em `/projetos/`.
- Autoria: assinatura final "Vicente, fundador" só se for ele a rever o texto (o Google valoriza dizer quem escreve e porquê). Sem biografia nem credenciais.

### 1.4 Links internos
Entrada (de onde se liga para aqui):
- `/restauracao/`: no cartão "Horários desatualizados no Google", texto de ligação "ver como revemos o perfil no Google".
- `/o-que-fazemos/`: na área 01 "Apresentação e presença", ligação a partir de "Informação no Google e noutros canais".
- `/` (início): na secção de serviços/leque (Google), ligação direta.
- `/menu-digital/`: parágrafo "O menu também vive no Google".
- Rodapé ou menu: não obrigatório; páginas de serviço ligam entre si e a partir de `/restauracao/`.
Saída:
- `/menu-digital/` (passo seguinte do percurso, no `Fim`).
- `/como-trabalhamos/` (ligação no texto "O que fazemos": "nada avança sem aprovação").
- `/restauracao/` (migalha contextual, texto "restaurantes, cafés e bares").
- `/contacto/` (CTA).
- Fontes do Google (externas, `rel="noopener"`).

### 1.5 CTA
Um botão no `Fim`: `/contacto/?negocio=restauracao&area=presenca`, texto do botão: "Falar com a Pongu" (igual ao padrão). Não pôr botão de contacto no primeiro ecrã além do da barra. Ligação secundária no `Fim`: WhatsApp (já existe).

## 2. Página nova: /menu-digital/

- Ficheiro: `src/pages/menu-digital.astro`. URL final: `https://pongu.pt/menu-digital/`.
- `title` (H1): Menu digital e código QR
- `seo`: `Menu digital para restaurantes em Amarante` (42 + 8 = 50)
- `description` (meta): `Menu digital para telemóvel e código QR para restaurantes em Amarante, Porto e Vila Real. O que a lei pede e como o atualizar. Primeira conversa gratuita.` (comprimento: confirmar ≤155 ao implementar; está no limite)
- `intro`: `Um menu que o cliente lê no telemóvel, sem abrir um PDF, e que o restaurante consegue atualizar. O código QR é só a porta de entrada: o que importa é o menu estar certo, em todo o lado.`
- `oferta`: a mesma de `/restauracao/`.
- Intenção principal: menu digital restaurante Amarante (hoje partilhada com `/restauracao/`: ver 4). Extensão: 700 a 900 palavras.

### 2.1 Estrutura
1. Cabeçalho (Interior).
2. H2 "Como o cliente o lê" (formato de ecrã de telemóvel ao lado do texto no computador, sozinho no telemóvel): três frases e ligação à demonstração (ver 4). Rótulo visível: "Demonstração conceptual: restaurante fictício."
3. H2 "O que inclui" (lista numerada 01 a 03): 01 o menu como página no telemóvel, com secções e fácil de ler; 02 o código QR, que aponta para um endereço fixo (mudar um preço não obriga a imprimir de novo; confirmar com o Vicente, D4, antes de afirmar); 03 o menu no Google (editor de menu ou ligação, ver `/perfil-google/`).
4. H2 "O código QR não dispensa a lista de preços" (bloco laranja, texto preto: único laranja da página): citar o guia DGC/AHRESP 2023: lista física à entrada e no interior, em português, todos os pratos e bebidas com preços e couvert; o digital complementa. Alergénios: Regulamento (UE) 1169/2011 e Decreto-Lei 26/2016; a informação é do restaurante e o menu digital tem lugar para ela. Frase de salvaguarda: "Isto não é aconselhamento jurídico: em caso de dúvida, confirme na ASAE ou na DGC." (Confirmar redação no PDF do guia antes de publicar.)
5. H2 "Um só menu, em todo o lado" (reutilizar a situação "Menu digital diferente do atual" de `/restauracao/`, em versão curta): problema (preços antigos, conversa à mesa), solução (um menu de referência, quem atualiza e quando).
6. H2 "Perguntas frequentes".
7. `Fim` com passo seguinte "Como trabalhamos" → `/como-trabalhamos/` + contacto.

### 2.2 Perguntas a responder (FAQ)
1. O código QR substitui o menu em papel? Não: guia DGC e AHRESP 2023; lista física à entrada e no interior. (Frase exata a validar no PDF.)
2. Que informação tem de estar no menu? Todos os pratos e bebidas com preços, em português (pode ter outras línguas), incluindo couvert (guia citado). Alergénios: responsabilidade do restaurante (Regulamento 1169/2011).
3. Preciso de uma aplicação ou de os clientes descarregarem algo? Não afirmar sem decisão D4 (onde o menu fica alojado). Redação neutra: "o cliente abre-o no navegador do telemóvel" só se for o produto.
4. PDF ou menu como página? Razão (opinião de design, não de lei): o PDF obriga a ampliar e a deslizar; a página lê-se no telemóvel e o Google consegue ler os dados para o perfil (Google pode transcrever menu do site). Sem estatísticas.
5. Como se atualiza um preço? Resposta depende de D4 (quem edita). Até lá: "combinamos consigo quem atualiza e quando".
6. O menu aparece no Google? Sim, via editor de menu ou ligação; demora 24 a 48 h (Google). Link `/perfil-google/`.
7. Quanto custa? Resposta padrão `faq`, sem valores.
8. Quanto tempo demora? "O prazo estimado vem na proposta, antes de aprovar" (já é o modelo de `/como-trabalhamos/`). Não inventar prazos.
9. Preciso de mudar de sistema (caixa, reservas)? Só responder depois de D4; é uma objeção prevista no plano (secção 7, passo 6). Se confirmado: "Não. Trabalhamos com o que já usa."
10. Posso ter o menu em mais línguas? Sim, desde que a lista em português exista (DECO e guia). 
11. Os clientes podem fazer pedidos pelo menu? Fora do âmbito desta página: remeter para `/restauracao/` (reservas e encomendas) sem prometer funcionalidade.
Sem FAQPage JSON-LD.

### 2.3 Prova a usar
- A demonstração `/projetos/menu-digital/` (Tasca do Exemplo), rotulada como demonstração, com ligação de texto descritiva ("ver o exemplo da Tasca do Exemplo").
- O guia DGC/AHRESP e a documentação do Google como fontes citadas, com ligação.
- Mesmas proibições da secção 1.3.

### 2.4 Links internos
Entrada: `/restauracao/` (caso "Menu digital diferente do atual"); `/o-que-fazemos/` (área 01, "Menus digitais"); `/projetos/` (cartão da demonstração: texto "ver como seria no seu restaurante"); `/perfil-google/`; `/projetos/menu-digital/` (banner no topo da demonstração, ver 4); `/` (leque Google, Menu, Mensagens).
Saída: `/projetos/menu-digital/` (prova), `/perfil-google/`, `/como-trabalhamos/` (passo seguinte), `/restauracao/`, `/contacto/`, guia DGC/AHRESP e Google (externos).

### 2.5 CTA
`/contacto/?negocio=restauracao&area=presenca` no `Fim`. (`presenca` é o valor do formulário para "Presença online e website", onde cabe o menu; não existe `area` própria para menus.)

## 3. Reforço de /como-trabalhamos/

Estado atual: seis etapas, bloco "Antes de começar", FAQ de seis perguntas (inclui `FAQPage` JSON-LD). `title` (H1) "Como trabalhamos"; `seo` e `description` já definidos no mapa: manter (`Como funciona: o método em seis etapas`, 46 caracteres com sufixo). Intenção: como funciona uma consultoria para pequenos negócios. O plano pede responder às perguntas reais ("quanto tempo demora", "preciso de mudar de sistema?").

### 3.1 O que acrescentar (ordem na página)
1. Cabeçalho e "As etapas" (manter). Nas etapas, ligações em texto: em "Observamos", "Google" → `/perfil-google/` e "menus" → `/menu-digital/`.
2. Nova secção H2 "A primeira conversa" (forma própria, antes ou depois, durante, depois; três colunas no computador, linha do tempo no telemóvel): antes (olhamos para o seu Google, site e menu; frase já existente "olhamos para o negócio como um cliente o vê"); durante (pode ser no seu restaurante; é gratuita e sem compromisso: frases já do site); depois (se fizer sentido, proposta escrita; se não, dizemos-lho). Resposta ao pedido: o site já promete resposta no próximo dia útil (plano, secção 7): repetir só se continuar verdadeiro.
3. Nova secção H2 "O que vai receber na proposta" (lista `proposta` de `conteudo.ts`: trabalho incluído, entregáveis, preço, prazo, responsabilidades, exclusões, critérios de avaliação). Aqui "preço" aparece como item da proposta, não como valor.
4. Nova secção H2 "O que lhe pedimos" (curta): acesso à informação do negócio e a quem decide; validar antes de dar por concluído. Só o que já consta do método. Qualquer pedido de acesso a contas (perfil Google, site) só depois de D3.
5. `bloco-escuro` "Antes de começar" (manter).
6. FAQ: manter as seis e acrescentar (respostas só com factos do site; onde falta decisão, não acrescentar a pergunta):
   - Quanto tempo demora? "O prazo estimado vem na proposta, antes de aprovar. Depende do que for combinado." (sem prazos).
   - Preciso de mudar de sistema? Só após D4.
   - E se não gostar da proposta? "Pode aceitar, ajustar ou recusar. A execução só começa depois da sua aprovação." (frase já em `passosDetalhe`)
   - A primeira conversa tem de ser no meu restaurante? "Pode ser no seu restaurante" (frase de `/restauracao/`); só afirmar outras opções depois de o Vicente confirmar.
   - Trabalham fora de Amarante? Só depois de D2 (zona). Até lá, não acrescentar.
   - Quem fica com o perfil e o menu no fim? Só depois de D3.
   Total de texto visível >500 palavras.
7. `Fim` com passo seguinte: "Pronto para a primeira conversa?" (é o último passo do percurso).

### 3.2 Links
Entrada: `/perfil-google/` e `/menu-digital/` (Fim: seguinte), `/restauracao/`, `/o-que-fazemos/` (bloco "Pontual ou continuado"), `/sobre/` (a frase "cada intervenção começa por compreender o negócio"), `/` e `/contacto/` (painel "o que acontece depois").
Saída: `/perfil-google/`, `/menu-digital/`, `/restauracao/`, `/contacto/?area=nao-sei` (CTA: a pessoa que ainda está a perceber como funciona raramente sabe a área; `nao-sei` é o valor "Ainda não sei. Preciso de ajuda a identificar.").
Prova: o próprio método (seis etapas e frases de honestidade do site). Sem casos nem números.

## 4. Canibalização com /projetos/menu-digital/

### Problema
- Hoje, `/projetos/menu-digital/` tem H1 "Menu digital" e `seo` "Exemplo de menu digital para restaurante". A página nova teria "Menu digital e código QR" e `seo` "Menu digital para restaurantes em Amarante". A intenção "menu digital restaurante" fica dividida entre dois URLs que têm quase o mesmo H1.
- `/restauracao/` tem `seo` "Menu digital e Google para restaurantes em Amarante" (mapa-pesquisa: intenção "menu digital restaurante Amarante"): é um terceiro URL a competir pelo mesmo termo.
- A demonstração tem pouco texto (um menu fictício): é a mais fraca das três, mas o título e o H1 curtos parecem a página principal.
- Nota: o Google não penaliza páginas parecidas; o risco é dispersar sinais e o Google escolher a página errada para a pesquisa. Isto é raciocínio meu, não regra citada do Google. Confirma-se no Search Console (6.2).

### Resolução recomendada (opção A, sem alterar URLs)
1. `/menu-digital/` é a única página de serviço para "menu digital": título, H1 e primeira ocorrência da expressão.
2. `/projetos/menu-digital/` passa a ser prova, com intenção "exemplo": `title` "Demonstração de menu digital"; `seo` "Demonstração de menu digital num telemóvel" (43 + 8 = 51); `description` "Exemplo de menu digital num telemóvel, com um restaurante fictício. Veja como um cliente o leria." H1 já distinto do H1 de `/menu-digital/`. Acrescentar no topo, abaixo do aviso de demonstração, uma ligação de texto: "Quer isto no seu restaurante? Ver como fazemos o menu digital" → `/menu-digital/`. A ligação inversa (de `/menu-digital/` à demonstração) usa texto descritivo, uma vez.
3. `/restauracao/` deixa de disputar o termo: mudar `seo` para algo sem "menu digital" no início, por exemplo `Consultoria para restaurantes, cafés e bares` (o título anterior no mapa; 44 + 8 = 52) e atualizar a linha em `docs/mapa-pesquisa.md` (intenção: consultoria restaurantes Amarante). A página mantém as ligações para `/menu-digital/` e `/perfil-google/` como "hub" que distribui para os serviços. (Esta é uma alteração a fazer na implementação; não foi feita agora.)
4. `/projetos/` e `/o-que-fazemos/` ligam à página de serviço com o texto "menu digital" e à demonstração com o texto "exemplo".
5. Sitemap: acrescentar `/perfil-google/` e `/menu-digital/`; manter a demonstração.

### Opção B (se o Search Console mostrar a demonstração a aparecer para pesquisas de serviço)
Pôr `noindex` na demonstração (passar a prop `noindex` do `Interior` ao `Base`), tirá-la do sitemap e manter a ligação interna. Não usar redirecionamento 301: a demonstração é conteúdo diferente e `/projetos/` liga-lhe.

Decisão a registar no Search Console: se, ao fim de algumas semanas (o Google diz que pode levar de horas a meses), `/projetos/menu-digital/` aparecer para consultas como "menu digital restaurante" acima de `/menu-digital/`, aplicar B.

## 5. Decisões em aberto (do Vicente) que bloqueiam texto

Decididas a 11 dez 2026: D1 retirar as frases de experiência (feito em /restauracao/, /sobre/ e na frase da marca); D2 Amarante, Porto e Vila Real; D3 o perfil e o menu são sempre do cliente; D4 o menu é uma página alojada pela Pongu, QR fixo, alterações feitas pela Pongu, sem mudar de sistema; D5 ligar ao PDF oficial (citação e regra da lista de preços confirmadas no PDF a 11 dez).
- D1: manter ou retirar as frases "conhecemos o setor por dentro" (`/restauracao/`) e "a experiência no setor da restauração" (`/sobre/`)? As páginas novas não as usam.
- D2: zona servida (Amarante, Porto, Vila Real) e resposta a quem está fora: bloqueia a pergunta da FAQ e o campo "área de serviço" no perfil Google.
- D3: o perfil Google e o menu ficam do cliente (é ele o proprietário, a Pongu é gestora)? Bloqueia perguntas de FAQ e a secção "O que lhe pedimos".
- D4: como é o produto "menu digital": onde o menu fica alojado, quem o edita, o QR é fixo, "não precisa de mudar de sistema". Bloqueia 5 respostas da FAQ.
- D5: ligar ao PDF do guia DGC/AHRESP e confirmar a frase sobre o QR antes de publicar.

## 6. Tarefas fora do site

### 6.1 Perfil Google da Pongu (campos)
Primeiro, a elegibilidade: o Google exige contacto presencial com clientes nas horas indicadas; negócios sem loja que se deslocam são "service-area business" e devem ocultar a morada; a área não deve passar cerca de 2 h de condução. Um escritório virtual só é aceite se tiver pessoal nas horas indicadas. A Pongu tem só "Amarante, Portugal" como morada pública: criar como negócio com área de serviço e ocultar a morada.

| Campo | Valor |
|---|---|
| Nome | `Pongu`, tal como no site e na papelaria. Sem "consultoria", sem "Amarante", sem slogan (o Google suspende nomes com palavras a mais) |
| Categoria principal | Escolher na lista do Google (em pt-PT confirmar o nome exato na interface): o mínimo possível, uma categoria de consultoria de gestão ou de marketing, formulada como "este negócio É um...". Nunca categorias como palavras-chave |
| Área de serviço | Amarante, Porto e Vila Real (sujeito a D2); verificar que cabe em cerca de 2 h de condução |
| Morada | Ocultar (negócio de área de serviço) |
| Horário | Os negócios só por marcação não devem indicar horário: não preencher, ou confirmar com o Vicente se há horas fixas |
| Telefone | Um número sob controlo do negócio. O site usa um número de WhatsApp: o Vicente decide se é o número público do perfil |
| Site | `https://pongu.pt/` (página inicial, sem redirecionamentos) |
| Descrição | Frase da marca do plano (secção 5) só depois de aprovada. Sem preços, sem promoções, sem links, sem experiência inventada, sem "anos de" |
| Serviços | Listar sem preços: perfil no Google, menu digital, comunicação com clientes, organização de pedidos |
| Fotografias | Só reais (logótipo, trabalho real). Seguir a política de fotos do Google |
| Avaliações | Só depois de trabalho real; pedir a cada cliente genuíno, sem desconto, sem brinde, sem escolher só os satisfeitos, sem trocas de avaliações com parceiros |
| Dados iguais ao site | Nome, zona e telefone/email idênticos aos de `/contacto/`. Nunca NIF nem nome completo do fundador: usar "Vicente, fundador" |
| Verificação | Seguir o método que o Google oferecer (pode ser vídeo, chamada ou carta; não confirmado para Portugal) |

### 6.2 Search Console
- Criar propriedade de domínio `pongu.pt` (verificação por registo DNS TXT no Cloudflare). Se preferir, propriedade por prefixo `https://pongu.pt/`.
- Enviar `https://pongu.pt/sitemap.xml` depois de acrescentar as duas páginas novas; confirmar que `robots.txt` não as bloqueia.
- "Inspeção de URL" e pedido de indexação para `/perfil-google/`, `/menu-digital/`, `/como-trabalhamos/` e `/projetos/menu-digital/`.
- Relatório de Desempenho, filtrar por página e por consultas contendo "perfil", "google", "menu", "ementa", "qr": registar consultas reais e posição. É assim que se obtêm os volumes que aqui faltam.
- Rever ao fim de 4 a 8 semanas (o Google indica que os efeitos levam de horas a meses): se a demonstração competir com `/menu-digital/`, aplicar a opção B (secção 4); se as páginas por cidade (Porto, Vila Real) mostrarem procura, só então criá-las (plano, secção 6).
- Ver também: o link de origem `?origem=parceiro-nome` não afeta o índice (o canonical não leva query).

### 6.3 Pedido de links a parceiros
- O Google refere links de outros sites como parte do "destaque" local. Pedir só links naturais de parceiros reais; sem trocas em massa.
- Cada parceiro liga à página do serviço que lhe faz sentido, com texto de ligação descritivo e `?origem=parceiro-nome` (só para o formulário saber):

| Tipo de parceiro | Página alvo | Texto de ligação sugerido |
|---|---|---|
| Fornecedor ou associação de restauração | `/restauracao/?origem=...` | "consultoria para restaurantes em Amarante" |
| Quem fala de Google e menus | `/perfil-google/?origem=...` | "perfil da empresa no Google para restaurantes" |
| Quem fala de menus e ementas | `/menu-digital/?origem=...` | "menu digital e código QR para restaurantes" |
| Contabilista, outros profissionais | `/` | "Pongu, consultoria para pequenos negócios em Amarante" |

- Mensagem ao parceiro: 3 frases, mesmas palavras da frase da marca; dizer a página exata e o texto sugerido; não pedir avaliações em troca de links.
- Registar os parceiros contactados em `founder/` (fora do repositório público).

## 7. Verificação feita e limites
- Li as páginas e docs pedidos; li também `Interior`, `Base`, `Fim`, `data/contacto.ts`, `data/conteudo.ts`, `sitemap.xml.ts`, `llms.txt.ts`.
- Fontes abertas por inteiro: documentação do Google (diretrizes de representação, conteúdo proibido, menu, classificação local, adicionar/reivindicar, dados estruturados LocalBusiness, FAQPage, título, SEO starter, conteúdo útil) e artigos do Montepio e DECO. Não abri o PDF do guia DGC/AHRESP; a frase sobre o QR é de segunda mão (secção 0).
- Não verifiquei: limite de caracteres da descrição do perfil, categorias exatas em pt-PT, método de verificação em Portugal, nem a política de fotos. Não há volumes de pesquisa em lado nenhum.
- Comprimentos: `seo` perfil 54, menu 50, demonstração 51, restauração 52 (todos ≤60 com sufixo); descrições perfil 154; a do menu tem de ser medida na implementação (≤155).

## Fontes
- Google, Guidelines for representing your business on Google: https://support.google.com/business/answer/3038177
- Google, Prohibited & restricted content (críticas): https://support.google.com/business/answer/2622994
- Google, About the menu editor: https://support.google.com/business/answer/9455840
- Google, Efetue a gestão da sua empresa (classificação local, pt): https://support.google.com/business/answer/7091?hl=pt-PT
- Google, Adicionar ou reivindicar o seu Perfil da Empresa: https://support.google.com/business/answer/2911778?hl=pt-PT
- Google Search Central, LocalBusiness structured data: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Google Search Central, FAQPage (rich result descontinuado): https://developers.google.com/search/docs/appearance/structured-data/faqpage
- Google Search Central, Title links: https://developers.google.com/search/docs/appearance/title-link
- Google Search Central, SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google Search Central, Conteúdo útil e centrado nas pessoas: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Governo de Portugal, Guia de Regras e Boas Práticas na Restauração e Bebidas (comunicado): https://portugal.gov.pt/gc23/comunicacao/comunicados/divulgado-guia-de-regras-e-boas-praticas-na-restauracao-e-bebidas
- Montepio, regras de couvert, gelo e água (cita o guia sobre QR e lista física): https://www.montepio.org/blog/pessoal/tem-de-pagar-o-couvert-gelo-ou-copos-de-agua-no-restaurante-conheca-as-regras/
- DECO Proteste, regras de cobrança em restaurantes (lista de preços em português): https://www.deco.proteste.pt/familia-consumo/ferias-lazer/dicas/restaurantes-regras-cobranca-entradas-gelo-copos-agua
- Decreto-Lei 26/2016 (alergénios, em complemento do Regulamento UE 1169/2011): https://ahresp.com/app/uploads/2018/12/Decreto-Lei_n.-26_2016_-junho.pdf
