# Estado do projeto Pongu

Atualizado a 6 de dezembro de 2026. Atualiza com `/fechar-sessao` antes de dar `/clear`.

## No ar
- pongu.pt = `main` (merge do PR #8, commit 619b7c6). Cloudflare Pages por upload direto (sem Git): `npm run deploy`.
- Preview: `npm run deploy:preview` → https://proposta.pongu.pages.dev
- Navbar fixa (esconde ao descer), Contacto discreto só depois do 1.º ecrã, menu do telemóvel em ecrã inteiro.
- Ficha da Tasca: interruptor + deslizar com o dedo (src/scripts/tasca.ts).
- Repositório arrumado (PR #3): docs/, design/arquivo/, `npm run estado|deploy|deploy:preview`, ferramentas de OCR/transcrição/documentos (ferramentas/README.md).
- WhatsApp 911 027 933 no bloco final de todas as páginas (Fim.astro), com "primeira conversa gratuita, orçamento por escrito".
- Sem aurora nem brilho no botão (o Vicente não gostou: "não ficou com charme").

## Decisões tomadas
- Um só pedido de contacto no 1.º ecrã (saiu o Contacto do topo).
- Marca atual fica. 4 identidades alternativas foram rejeitadas (6 dez).
- Sem scroll-reveal, sem transições entre páginas, nada animado nas páginas legais.
- Ferramentas locais primeiro: OCR (Tesseract), transcrição (whisper-ctranslate2), doc2md, pagina. Hook bloqueia leitura direta de media pesada.
- Sem preço no site por agora: "temos muitas variáveis". O preço sai da meta de rendimento (contas fora do repositório, que é público). Poucos clientes, muita qualidade, modelo mensal.
- Mantém o emprego até a Pongu garantir 70 % da meta mensal.
- Tarefas do site em GitHub Issues (skill `/tarefas`, etiquetas site/conteudo/bloqueado-vicente). Nada de preços ou clientes nas issues.
- Plugins: ponytail (lite) e web-quality-skills instalados; caveman e o setup do vibe-coding-toolkit recusados (mexem demais na máquina).

## Decisões pendentes
- Preço mensal por cliente: confirmar contas com um contabilista. Calculadora: https://claude.ai/artifact/MudpPLkcYmPJ8wYKE8jBgo
- Sobre: experiência no setor (issue #6).
- Tirar Porto e Vila Real? (issue #7)

## Próximos passos
1. Hoje: anotar a falha de 10 restaurantes de Amarante no Google Maps (conselho r5).
2. Oferta com orçamento à medida no topo de /restauracao/ e na home (issue #5).
3. Dias 2–14: visitar donos. O site não é o gargalo.
4. Sessão nova: `/web-quality-skills:web-quality-audit` no pongu.pt.
5. Adiado até haver cliente pago: fase 2/3 do plano (founder/board/plano-r5.md).

## Onde está o quê
- Regras de gosto e texto: DESIGN.md (ler antes de mexer no design).
- Conselho (3 lentes): founder/board.md + founder/board/ (local, não vai para o git).
- Auditorias antigas: docs/revisao-design.md. Notas soltas: docs/notas/.
- Protótipos de direções antigas: design/arquivo/versoes/ (não usados no site).
