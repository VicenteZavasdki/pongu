# Estado do projeto Pongu

Atualizado a 22 de dezembro de 2026. Atualiza com `/fechar-sessao` antes de dar `/clear`.

## Design novo "A lente" (ramo `design-lente`, por publicar)
- Preview: https://design.pongu.pages.dev (`npx wrangler pages deploy dist --project-name pongu --branch design`). Regras em DESIGN.md. Sem push nem PR.
- Feito: ilustrações nas páginas principais, menu em cinco tabuletas (P·O·N·G·U), lente na tasca, três painéis de perguntas (aprovados, não mexer), contacto em três perguntas, rodapé com a vila.
- Imagens: usar sempre `src/components/Arte.astro` (AVIF e WebP em três tamanhos).
- Verificado a 22 dez: `npm test`, build, 16 páginas a 390 e 1280 sem erros, scroll lateral nem falhas do axe; menu, lente e formulário no Firefox e no WebKit.
- Falta: envio real do formulário; telemóvel verdadeiro; decidir as placas pretas por cima de títulos pretos ao subir a página no telemóvel.
- Junção com o CRM ensaiada no ramo local `ensaio-design-crm`: conflitos resolvidos e testes a passar. O formulário novo não pede prazo nem tipo de negócio: sem as correções desse ramo, o pedido não entra na D1. Se `design-lente` ou `ops-leads` avançarem, repetir a junção.

## No ar
- pongu.pt = `main` desde 22 dez 2026 (PRs #77 e #83): design "A lente" nas 16 páginas, com percurso falha, solução, exemplo, conversa; textos legais conferidos com a lei; zonas Amarante, Porto e Vila Real em todo o site. Regras em DESIGN.md. **Sem o CRM.**
- Formulário em três perguntas (não pede prazo nem tipo de negócio). Testado num telemóvel: chegam o pedido e a confirmação. O aviso "Sender checks" do Mailflare é só o Reply-To para o cliente (SPF, DKIM e DMARC passam).
- SEO: páginas numa só lista, `src/data/indice.ts` (sitemap.xml, sitemap.txt, llms.txt, llms-full.txt). O build falha se faltar lá uma página ou se um título passar de 60 caracteres. Sitemap submetido no Google e no Bing; a meta `msvalidate.01` da home não se tira. `pongu.pages.dev` tem noindex.
- Imagens sempre com `src/components/Arte.astro`. Os três painéis da home não se mexem.
- Publicar: Pages por upload direto, `npm run deploy` (skill `/publicar`). Preview do design: https://design.pongu.pages.dev. CI: Action `verificar` em cada PR e no main. Se o wrangler disser que não chega ao servidor de login: `! npx wrangler login`.

## Decisões tomadas
- Site novo aprovado ("Por mim está ótimo, adorei") e publicado; o CRM é "completamente à parte" (22 dez).
- Vai ter com o dono em Amarante, no Porto e em Vila Real. O email da Pongu lê-se no Mailflare, na Cloudflare (22 dez).
- Sem scroll-reveal, sem transições entre páginas, nada animado nas páginas legais.
- Ferramentas locais primeiro: OCR (Tesseract), transcrição (whisper-ctranslate2), doc2md, pagina. Hook bloqueia leitura direta de media pesada.
- Sem preço no site por agora: "temos muitas variáveis". O preço sai da meta de rendimento (contas fora do repositório, que é público). Poucos clientes, muita qualidade, modelo mensal.
- Mantém o emprego até a Pongu garantir 70 % da meta mensal.
- Tarefas do site em GitHub Issues (skill `/tarefas`, etiquetas site/conteudo/bloqueado-vicente). Nada de preços ou clientes nas issues.
- Retirar do site as frases de experiência no setor (11 dez; substitui a #6). O ramo `repor-sobre` não se junta.
- Perfil e menu são do cliente; menu alojado pela Pongu, QR fixo; citar o PDF oficial DGC/AHRESP (11 dez).
- Preço misto: orçamento por escrito no arranque e manutenção mensal opcional, sem valores no site (12 dez).
- A empresa funciona primeiro só com o Vicente (pior caso). Vendedor e ferramentas para ele só quando houver caixa (12 dez).
- Controlo de tempo do formulário sem JS: risco de spam aceite ("aceito", #44).
- Ferramentas: graphify instalado (grafo em graphify-out/, ignorado no git). n8n só depois do 1.º cliente pago; ECC e REA não servem; taste-skill só quando voltar ao design.
- Agentes de IA: só o que é verdadeiro para um site de apresentação. WebMCP sim ("faz o webmcp"); API Catalog, OAuth, auth.md, MCP, A2A, Web Bot Auth e DNS-AID não (não há API pública, login nem agente).
- Stack fica: Astro, TS, CSS próprio, JS nativo, npm, Cloudflare Pages. Svelte/Solid/Tailwind/Bun testados e rejeitados (6–8× mais JS, sem ganho). Integrar o exp-final e limpar a Cloudflare: "Sim".
- `/fechar-sessao` faz commit e push do estado sozinha e arruma o que a sessão abriu ("deixar as coisas mais automatizadas"). A skill vive em .claude/ (fora do git).

- Vídeos (11 dez): guião objeção/resposta do Sr. José rejeitado ("horrendo" para hero/comercial); escolhida a storyline A "A rua" (filme do fundador, voz do Vicente gravada). ElevenLabs Starter assinado; Higgsfield com conta (CLI ligado).
- Limpeza (11 dez): GitHub só com pongu, dotfiles e perfil (README novo focado na Pongu, histórico reescrito sem dados antigos); tarot, portfolio e ai-dev-workflow apagados. mailflare fica (da Pongu). Skills de vídeo mudadas para ~/pongu-videos/.claude. Sem selos de confiança no rodapé, só "Avalie-nos no Google".
- Sessão 10-11 dez: sem /conselho nem conselhos não pedidos (skill apagada). Funil: todas as perguntas novas, confirmação por email, páginas de serviço novas, frase da marca provisória, TRIAVE como entidade RAL. Livro de Reclamações registado.
- Oferta (13 dez): a Pongu não é "a solução de tudo" nem uma equipa digital a tempo inteiro; custos e margem por prato ficam fora, porque variam em cada casa. Começar pelo rendimento de que precisa.
- O site dá credibilidade; quem traz clientes é o Vicente, com visitas (13 dez).
- Grafo, plano por tarefas e sessões automáticas apagados a pedido: uma coisa de cada vez (12 dez). Override css-what: retirar quando o svgo atualizar.

## Decisões pendentes
- **Oferta**, por validar com 5 donos: "O senhor diz o que quer vender hoje. Nós fazemos com que o cliente o peça." Perguntas, regra e contas em `founder/definicao-pongu.md`, secção 0 (local).
- Lista de seis pontos em /perfil-google/ (#81): sim ou não. Recomendação: sim.
- Duas ou três frases do Vicente para a página Nós (#82).
- CRM: sem a pergunta do prazo, todos os pedidos da zona ficam "Quente". Manter ou mudar.
- Folgas por semana do Vicente: bloqueia a agenda do CRM (6b e 6c).

## Próximos passos
Uma coisa de cada vez, por esta ordem:
1. **Vicente: perguntar a 5 donos** (3 perguntas, sem vender). Decide a oferta e o resto. O site já serve para mostrar.
2. **CRM** (PR #74, issue #76, `docs/plano-crm.md`): juntar o `main` ao `ops-leads` (12 ficheiros com conflito; soluções no ramo local `ensaio-design-crm`, anterior ao SEO). Cuidado: tipo e prazo vazios não podem ir `undefined` para a D1, e a `campanha` dos folhetos tem de sobreviver. Depois: Privacidade com os dados guardados e os de visitas, migração 0004, login no preview, publicar.
3. A partir de 5 de janeiro de 2027: rever o relatório de páginas do Search Console. Se Nós e O que fazemos continuarem "Crawled, not indexed" com visita posterior a 22 dez, rever o texto.
4. Vicente: aviso no telemóvel quando chega email ao Mailflare, campo do site no Perfil do Google, adesão ao TRIAVE, contabilista (`founder/perguntas-contabilista.md`).
- À espera de vez: contrato (rascunho em `founder/legal/`, rever com advogado), calculadora, faturas, entrada de cliente, PRs #72 e #73.
- Ultrapassados pelo site novo, por apagar com o ok do Vicente: ramos `carta`, `lente`, `legal-site` e as pastas ~/pongu-carta, ~/pongu-caderno, ~/pongu-legal.
- Parado até o Vicente pedir: vídeos e Sr. José (~/pongu-videos).
- Ferramenta: skill `/lei` (lei portuguesa e da UE na fonte).
