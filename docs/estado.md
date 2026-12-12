# Estado do projeto Pongu

Atualizado a 12 de dezembro de 2026. Atualiza com `/fechar-sessao` antes de dar `/clear`.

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
- Retirar do site as frases de experiência no setor (11 dez; substitui a #6). O ramo `repor-sobre` não se junta.
- Perfil e menu são do cliente; menu alojado pela Pongu, QR fixo; citar o PDF oficial DGC/AHRESP (11 dez).
- Preço misto: orçamento por escrito no arranque e manutenção mensal opcional, sem valores no site (12 dez).
- A empresa funciona primeiro só com o Vicente (pior caso). Vendedor e ferramentas para ele só quando houver caixa (12 dez).
- Grafo, plano por tarefas e sessões automáticas: experimentados e apagados a pedido ("muita informação ao mesmo tempo"). Uma coisa de cada vez (12 dez).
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
- Publicar os textos legais (ramo `legal-site`): falta o "põe no ar".
- Que tecnologias o Vicente quer usar e ainda não usamos: perguntado, sem resposta.
- Em que serviço se lê o email da Pongu (para a Privacidade) e que morada usar no site.
- Frase da marca: A, B, C ou a atual (ramos `ausencia-frase*`).

## Próximos passos
Uma coisa de cada vez, por esta ordem:
1. **Textos legais**: ramo local `legal-site` (pasta ~/pongu-legal, 1 commit, testado, preview https://legal.pongu.pages.dev). Publicar antes do CRM; `privacidade.astro` dá conflito com o PR #74: manter os dois textos.
2. **Redesign do CRM** (PR #74, `docs/plano-crm.md`): um ecrã com o que há para fazer hoje, dentro do limite de uma pessoa. Há outra sessão a trabalhar em `ops-leads`: confirmar com `claude agents` antes de mexer. Issue #76 para publicar.
3. **Redesign do site**: ramo local `lente` (~/pongu-caderno). Só depois do CRM: chocam nos ficheiros do formulário. Textos do preço misto no ramo local `prototipos-ausencia`.
4. Vicente: enviar a adesão ao TRIAVE, testar um envio real em pongu.pt/contacto/, submeter o sitemap no Search Console, falar com o contabilista (`founder/perguntas-contabilista.md`).
- À espera de vez: contrato (rascunho em `founder/legal/`, rever com advogado), calculadora, faturas, entrada de cliente, PRs #72 e #73.
- Parado até o Vicente pedir: vídeos e Sr. José (~/pongu-videos).
- Ferramenta: skill `/lei` (lei portuguesa e da UE na fonte).
