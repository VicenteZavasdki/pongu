# Estado do projeto Pongu

Atualizado a 22 de dezembro de 2026 (só a secção do design novo; o resto é de 11 dez). Atualiza com `/fechar-sessao` antes de dar `/clear`.

## Design novo "A lente" (ramo `design-lente`, por publicar)
- Preview: https://design.pongu.pages.dev (`npx wrangler pages deploy dist --project-name pongu --branch design`). Regras em DESIGN.md. Sem push nem PR.
- Feito: ilustrações nas páginas principais, menu em cinco tabuletas (P·O·N·G·U), lente na tasca, três painéis de perguntas (aprovados, não mexer), contacto em três perguntas, rodapé com a vila.
- Imagens: usar sempre `src/components/Arte.astro` (AVIF e WebP em três tamanhos).
- Verificado a 22 dez: `npm test`, build, 16 páginas a 390 e 1280 sem erros, scroll lateral nem falhas do axe; menu, lente e formulário no Firefox e no WebKit.
- Falta: envio real do formulário; telemóvel verdadeiro; decidir as placas pretas por cima de títulos pretos ao subir a página no telemóvel.
- Junção com o CRM ensaiada no ramo local `ensaio-design-crm`: conflitos resolvidos e testes a passar. O formulário novo não pede prazo nem tipo de negócio: sem as correções desse ramo, o pedido não entra na D1. Se `design-lente` ou `ops-leads` avançarem, repetir a junção.

## No ar
- pongu.pt = `main` (funil, PR #70, publicado a 11 dez: formulário de 8 passos com zona/prazo/origem, email de confirmação, assunto classificado; /perfil-google/, /menu-digital/; 4 demonstrações da Tasca do Exemplo em série; ícones do navegador completos; Termos com TRIAVE). Antes: novo design (PR #68). Pages por upload direto: `npm run deploy`; preview `npm run deploy:preview` → https://proposta.pongu.pages.dev
- Novo design: Mona Sans variável local (158 KB, preload, cache 1 ano; ss03 texto, ss06 títulos, ss05 global corrige o "a" acentuado), capas numeradas, bloco laranja (máx. 1 por página), faixa escura, movimento ligado ao scroll só em CSS (estado final sem suporte ou com reduzir movimento), capas presas no computador. Plano: docs/plano-design.md; direção: design/direcao-2027.md; desempenho: docs/desempenho-fonte.md (Lighthouse 100).
- Títulos e descrições por intenção de pesquisa (docs/mapa-pesquisa.md). O build falha sem título, descrição única, canonical, 1 H1, alt ou com link interno partido.
- CI: GitHub Action `verificar` (build + testes) em cada PR e push para main (PR #67).
- /type-specimen/ público mas noindex e fora do sitemap.
- Dependências: override css-what ^8.1.0 (PR #69); retirar quando o svgo atualizar. 0 alertas Dependabot.
- Antes: formulário sem JS + Resend, CSP do Astro com hashes, WebMCP `pedir_contacto`, llms.txt, Markdown para agentes, Content-Signal. Ficha da Tasca com interruptor e gesto (src/scripts/tasca.ts).
- Teste Safari: WebKit do Playwright local (PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1).

## Decisões tomadas
- Um só pedido de contacto no 1.º ecrã (saiu o Contacto do topo).
- Marca atual fica. 4 identidades alternativas foram rejeitadas (6 dez).
- Sem scroll-reveal, sem transições entre páginas, nada animado nas páginas legais.
- Ferramentas locais primeiro: OCR (Tesseract), transcrição (whisper-ctranslate2), doc2md, pagina. Hook bloqueia leitura direta de media pesada.
- Sem preço no site por agora: "temos muitas variáveis". O preço sai da meta de rendimento (contas fora do repositório, que é público). Poucos clientes, muita qualidade, modelo mensal.
- Mantém o emprego até a Pongu garantir 70 % da meta mensal.
- Tarefas do site em GitHub Issues (skill `/tarefas`, etiquetas site/conteudo/bloqueado-vicente). Nada de preços ou clientes nas issues.
- Experiência no setor é verdadeira: o texto do Sobre fica (#6).
- Porto e Vila Real ficam no site (#7).
- Texto da oferta aprovado tal como está (#5).
- Polimento do site feito já, sem esperar pelo 1.º cliente pago ("faz agora"). Protótipos novos do topo rejeitados ("não gostei, deixa estar").
- Controlo de tempo do formulário sem JS: risco de spam aceite ("aceito", #44).
- Ferramentas: graphify instalado (grafo em graphify-out/, ignorado no git). n8n só depois do 1.º cliente pago; ECC e REA não servem; taste-skill só quando voltar ao design.
- Agentes de IA: só o que é verdadeiro para um site de apresentação. WebMCP sim ("faz o webmcp"); API Catalog, OAuth, auth.md, MCP, A2A, Web Bot Auth e DNS-AID não (não há API pública, login nem agente).
- Stack fica: Astro, TS, CSS próprio, JS nativo, npm, Cloudflare Pages. Svelte/Solid/Tailwind/Bun testados e rejeitados (6–8× mais JS, sem ganho). Integrar o exp-final e limpar a Cloudflare: "Sim".
- Novo design (10 dez): design editorial rejeitado ("parece tudo a mesma coisa"); laranja em blocos grandes e cada secção com forma própria; Mona Sans no lugar da Space Grotesk ("Autorizo a substituição"); ss03 + ss06 + ss05, zero sem traço; publicar ("Sim continue").
- `/fechar-sessao` faz commit e push do estado sozinha e arruma o que a sessão abriu ("deixar as coisas mais automatizadas"). A skill vive em .claude/ (fora do git).
- Plugins: ponytail (lite) e web-quality-skills instalados; caveman e o setup do vibe-coding-toolkit recusados (mexem demais na máquina).

- Vídeos (11 dez): guião objeção/resposta do Sr. José rejeitado ("horrendo" para hero/comercial); escolhida a storyline A "A rua" (filme do fundador, voz do Vicente gravada). ElevenLabs Starter assinado; Higgsfield com conta (CLI ligado).
- Limpeza (11 dez): GitHub só com pongu, dotfiles e perfil (README novo focado na Pongu, histórico reescrito sem dados antigos); tarot, portfolio e ai-dev-workflow apagados. mailflare fica (da Pongu). Skills de vídeo mudadas para ~/pongu-videos/.claude. Sem selos de confiança no rodapé, só "Avalie-nos no Google".
- Sessão 10-11 dez: sem /conselho nem conselhos não pedidos (skill apagada). Funil: todas as perguntas novas, confirmação por email, páginas de serviço novas, frase da marca provisória, TRIAVE como entidade RAL. Livro de Reclamações registado.

## Decisões pendentes
- Respostas para as páginas novas (docs/funil/seo.md, D1 a D4).
- Modelo de preço: o site/DESIGN.md dizem "orçamento por escrito" caso a caso, o plano diz mensalidade. Decidir antes das visitas.
- Preço mensal por cliente: confirmar contas com um contabilista. Calculadora: https://claude.ai/artifact/MudpPLkcYmPJ8wYKE8jBgo

## Próximos passos
- Parado (11 dez, decisão do Vicente): vídeo "A rua" e Sr. José (~/pongu-videos). Mais tarde: Remotion/HyperFrames + Higgsfield para tutoriais e posts do blog. Não propor até ele pedir.
0. PRs abertos: #72 (link "Avalie-nos no Google" no rodapé, preview em proposta.pongu.pages.dev, publicar com "põe no ar") e #73 (.gitignore de experimentos/.agents).
1. Funil, páginas /perfil-google/ e /menu-digital/, 4 demonstrações da Tasca e ícones novos no ar desde 11 dez (PR #70). Falta o Vicente testar um envio real do formulário em pongu.pt/contacto/ (email interno + confirmação).
2. Vicente: enviar a adesão assinada ao TRIAVE; depois, mudar nos Termos "entidade competente" para "aderiu ao TRIAVE". Submeter https://pongu.pt/sitemap.xml no Search Console.
3. Respostas para as páginas novas (docs/funil/seo.md, D1 a D4): de quem fica o perfil e o menu; onde fica o menu e quem o edita; QR fixo; trabalho fora de Amarante. A frase da marca está provisória.
- Plano: docs/plano-funil.md. Adiado: visitas aos donos, modelo de preço (secção 8 do plano).
