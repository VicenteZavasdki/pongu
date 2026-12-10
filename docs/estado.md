# Estado do projeto Pongu

Atualizado a 10 de dezembro de 2026. Atualiza com `/fechar-sessao` antes de dar `/clear`.

## No ar
- pongu.pt = `main` (PR #53, publicado a 10 dez). Cloudflare Pages por upload direto (sem Git): `npm run deploy`.
- Preview: `npm run deploy:preview` → https://proposta.pongu.pages.dev
- Navbar fixa (esconde ao descer), Contacto discreto só depois do 1.º ecrã, menu do telemóvel em ecrã inteiro.
- Ficha da Tasca: interruptor + deslizar com o dedo (src/scripts/tasca.ts).
- Repositório arrumado (PR #3): docs/, design/arquivo/, `npm run estado|deploy|deploy:preview`, ferramentas de OCR/transcrição/documentos (ferramentas/README.md).
- WhatsApp 911 027 933 no bloco final de todas as páginas (Fim.astro), com "primeira conversa gratuita, orçamento por escrito".
- Oferta no topo da home e de /restauracao/: primeira conversa gratuita (pode ser no restaurante) e orçamento por escrito (PR #15).
- /contacto/ sem salto ao carregar (CLS 0,23 → 0); o script inline está autorizado por hash na CSP (public/_headers): se mudar, atualizar o hash (PR #12, #14).
- Formulário aceita emails com apóstrofo; envio só pela Resend; `npm test` testa a validação (PR #12, #13).
- Auditoria web (Lighthouse telemóvel): 100 em tudo nas 4 páginas principais (6 dez).
- Auditoria (6 dez, PR #25): formulário funciona sem JS (#enviado/#erro por :target), mesma validação de email no browser e servidor, testes do anti-spam, listas do formulário só em src/data/contacto.ts, regresso ao modo simples se o script falhar. Envio real pela Resend confirmado.
- Texto r6 (PR #26) e polimento (PR #29): topo "Vemos o seu negócio como um cliente o vê…", Fim "Quer ver o seu negócio como um cliente o vê?", Pongu (não PONGU), menos números e bolinhas, método da home numa frase, sem "Uma nota honesta", CTA e menu móvel com animações afinadas.
- Auditorias Hallmark (7 dez, PR #41, issues #31–#40): borda dos campos a 3:1, cores em tokens, botão desativado visível, interruptor/FAQ só transform/opacity, títulos das secções maiores, topo da home cabe em 1280×800, sem travessões, espaçamento 4px. Relatório local: .hallmark/ (não vai para o git).
- Auditoria ponytail (PR #46): o build falha se o script inline não tiver o hash no CSP; teste do formulário sem JS (14 casos).
- Regras novas no DESIGN.md (PR #47): espaçamento em múltiplos de 4px; nunca travessão no texto visível (o build falha se houver). /termos/ sem travessão no CICAP.
- Prontidão para agentes de IA (PR #48–#51): Content-Signal no robots.txt (ai-train=no), Markdown com `Accept: text/markdown` (scripts/markdown.mjs gera index.md no build; functions/_middleware.ts serve-o), Link header na home (llms.txt, sitemap), WebMCP `pedir_contacto` (src/scripts/webmcp.ts → /api/contacto). Cloudflare Agent Readiness: nível 1 5/5. Scanner: isitagentready.com/api/scan.
- Experiências de stack (9–10 dez, ramo `ccr-a928c9d6-kudnqb`, relatório `experimentos/RELATORIO-FINAL.md`, interativo https://claude.ai/artifact/1VxLq79HSbQ1LSRtGGoUSK). PR #53 no ar: CLS 0 (3 causas corrigidas), fonte variável, CSP do Astro (`security.csp`; o build lê os hashes do `<meta>` de cada página; script `is:inline` precisa de `Astro.csp.insertScriptHash`), Speculation Rules. Produção: 45 KB por página (era 77), navegação 296 ms (era 619), 0 violações de CSP.
- Cloudflare (10 dez): pré-visualizações `exp-*` apagadas; desligados detetor de robôs por JS, ofuscação de email e proteção de hotlink; apagada a instância AI Search "Search for agents" (tirou as metas `agent:` e o `/.webmcp/bridge.js` da Cloudflare). O WebMCP próprio (`pedir_contacto`) e o llms.txt continuam no ar. Zstandard testado e rejeitado (7–8% pior que Brotli).
- Sem aurora nem brilho no botão (o Vicente não gostou: "não ficou com charme").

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
- Plugins: ponytail (lite) e web-quality-skills instalados; caveman e o setup do vibe-coding-toolkit recusados (mexem demais na máquina).

## Decisões pendentes
- Modelo de preço: o site/DESIGN.md dizem "orçamento por escrito" caso a caso, o plano diz mensalidade. Decidir antes das visitas.
- Design editorial (`experimentos/DESIGN-EDITORIAL.md`, patch `exp-editorial.patch`): sim ou não. Fotografias reais seguem o guia lá.
- Preço mensal por cliente: confirmar contas com um contabilista. Calculadora: https://claude.ai/artifact/MudpPLkcYmPJ8wYKE8jBgo

## Próximos passos
1. Novo design no ramo `novo-design` (PR #68, rascunho; preview proposta.pongu.pages.dev): Mona Sans com preload, página inicial com movimento ligado ao scroll e capas presas (computador), títulos por intenção de pesquisa, páginas interiores com o sistema novo. Falta: revisão do Vicente no telemóvel, teste no iPhone (#64), conjuntos estilísticos (#65), depois publicar (#61) só com ordem dele. Dependabot (#66): esperar nova versão do svgo.
2. Reverificar o nível do Cloudflare Agent Readiness (a instância "Search for agents" foi apagada a 10 dez).
- Adiado pelo Vicente (10 dez): falhas dos 10 restaurantes no Google Maps, visitas aos donos, modelo de preço, conselho, fase 2/3 do plano r5.

## Onde está o quê
- Regras de gosto e texto: DESIGN.md (ler antes de mexer no design).
- Conselho (3 lentes): founder/board.md + founder/board/ (local, não vai para o git).
- Auditorias antigas: docs/revisao-design.md. Notas soltas: docs/notas/.
- Protótipos de direções antigas: design/arquivo/versoes/ (não usados no site).
