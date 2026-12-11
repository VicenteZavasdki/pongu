# Estado do projeto Pongu

Atualizado a 10 de dezembro de 2026. Atualiza com `/fechar-sessao` antes de dar `/clear`.

## No ar
- pongu.pt = `main` (novo design, PR #68, publicado a 10 dez). Pages por upload direto: `npm run deploy`; preview `npm run deploy:preview` → https://proposta.pongu.pages.dev
- Novo design: Mona Sans variável local (158 KB, preload, cache 1 ano; ss03 texto, ss06 títulos, ss05 global corrige o "a" acentuado), capas numeradas, bloco laranja (máx. 1 por página), faixa escura, movimento ligado ao scroll só em CSS (estado final sem suporte ou com reduzir movimento), capas presas no computador. Plano: docs/plano-design.md; direção: design/direcao-2027.md; desempenho: docs/desempenho-fonte.md (Lighthouse 100).
- Títulos e descrições por intenção de pesquisa (docs/mapa-pesquisa.md). O build falha sem título, descrição única, canonical, 1 H1, alt ou com link interno partido.
- CI: GitHub Action `verificar` (build + testes) em cada PR e push para main (PR #67).
- /type-specimen/ público mas noindex e fora do sitemap.
- Dependências: override css-what ^8.1.0 (PR #69); retirar quando o svgo atualizar. 0 alertas Dependabot.
- Antes: formulário sem JS + Resend, CSP do Astro com hashes, WebMCP `pedir_contacto`, llms.txt, Markdown para agentes, Content-Signal. Ficha da Tasca com interruptor e gesto (src/scripts/tasca.ts).
- Teste Safari: WebKit do Playwright corre localmente (libs copiadas para ~/.cache/ms-playwright/webkit-2388/minibrowser-*/sys/lib; usar PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1).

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

## Decisões pendentes
- Modelo de preço: o site/DESIGN.md dizem "orçamento por escrito" caso a caso, o plano diz mensalidade. Decidir antes das visitas.
- Preço mensal por cliente: confirmar contas com um contabilista. Calculadora: https://claude.ai/artifact/MudpPLkcYmPJ8wYKE8jBgo

## Próximos passos
1. PR #70 (funil) em rascunho, preview em proposta.pongu.pages.dev. Antes de pôr no ar: o Vicente testa um envio real no preview (email interno + confirmação).
2. Vicente, fora do site: aderir à TRIAVE e confirmar que cobre Amarante; acabar o registo no Livro de Reclamações (entidade: ASAE; CAE o das Finanças).
3. Respostas para as páginas novas (docs/funil/seo.md, D1 a D4): de quem fica o perfil e o menu; onde fica o menu e quem o edita; QR fixo; trabalho fora de Amarante. A frase da marca está provisória.
4. Depois do merge: apagar as worktrees em .claude/worktrees/ e os ramos funil-form, funil-percurso, funil-seo; submeter o sitemap no Search Console.
- Plano: docs/plano-funil.md. Adiado: visitas aos donos, modelo de preço (perguntas de preço na 1.ª conversa, secção 8 do plano).
