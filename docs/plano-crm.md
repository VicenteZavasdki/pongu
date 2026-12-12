# Plano do CRM: interface e automações

Pedido do Vicente (12 dez 2026): interface coerente, automações úteis para o funil (`docs/plano-funil.md`, secções 7 e 9) e trabalho contínuo com auditoria. Este ficheiro é a fila do ciclo automático. O repositório é público: aqui não entram leads, contactos, preços, segredos nem IDs.

## Princípios

- Cada lead aberto tem um próximo passo com data. O ecrã Hoje e os alertas saem daí.
- Regras fixas em código, sem modelo. Nada é enviado em nome do Vicente: só rascunhos para copiar.
- O que tem de correr sempre fica na Cloudflare, não no PC nem no telemóvel antigo.

## Funil e automações

| Etapa | Automação |
|---|---|
| Novo | Alerta ntfy se for quente (feito). Próximo passo "Responder" com data: quente no próprio dia, os outros no dia seguinte. Rascunho de resposta pronto a copiar |
| Conversa | Próximo passo "Marcar conversa" e data escolhida pelo Vicente |
| Proposta | Próximo passo "Saber da proposta" a 5 dias. Rascunho de seguimento |
| Cliente | Lista de tarefas: pedir avaliação no Google, pedir autorização para o antes/depois. Revisão mensal do Google, do horário e do menu |
| Perdido | Motivo opcional, para aprender com ele |

## Fila

- [x] 1. Coerência: "o lead" no masculino, Pipeline por estado no telemóvel, seletor discreto, barra inferior, dados de demonstração fora do pacote de produção
- [x] 2. Próximo passo e data (`ops/d1/0003_passos.sql`, API, ficha, Hoje ordenado por data)
- [x] 3. Rascunhos por modelo na ficha (novo, fora da zona, seguimento de proposta, pedido de avaliação), com botão copiar
- [ ] 4. Teste local completo: `wrangler pages dev` com D1 local e sem chave do Resend
- [ ] 5. Lista de tarefas ao passar a cliente e revisão mensal
- [ ] 6. Worker com Cron Trigger: uma linha diária no ntfy só com contagens, sem nomes
- [ ] 7. Números do funil: origem, passagem entre estados, tempo até à primeira resposta
- [ ] 8. Comando "inbox" no Claude Code: mostra o mesmo resumo do Hoje
- [ ] 9. Avaliações novas no Google de clientes: investigar se há forma fiável e gratuita

## Só com o ok do Vicente

- Aplicar migrações na D1 remota (`0002`, `0003` e seguintes)
- Juntar `/api/crm` à aplicação Access, em produção e no preview
- Separar a base de dados do preview da de produção e tirar a chave do Resend do preview (hoje um teste no preview grava na base real e envia email)
- Publicar previews, juntar o PR #74 ao `main`, publicar em produção e publicar o Worker
- Apagar a linha de teste

## Regras do ciclo

1. Uma volta por hora, um item da fila por volta.
2. Construir, correr `npm test` e `npm run build`, ver os ecrãs alterados e rever o diff.
3. Escrever pelo menos uma objeção honesta abaixo, e corrigi-la ou deixá-la em aberto.
4. Commit no ramo `ops-leads`. Nunca: `main`, deploy, D1 remota, Access, segredos, envio de emails, apagar dados.
5. Se só restarem itens que precisam de ok, avisar o Vicente e parar o ciclo.

## Objeções e auditoria

| Data | Objeção | Estado |
|---|---|---|
| 12 dez | O preview usa a base e o email de produção: testar lá suja dados reais | Aberta, precisa de ok |
| 12 dez | `/api/crm` não está no Access: a página real abriria sem dados | Aberta, precisa de ok |
| 12 dez | Mandar leads ao Claude para escrever rascunhos é um novo destino de dados pessoais e pode obrigar a mudar a Política de Privacidade | Evitada: modelos fixos primeiro |
| 12 dez | Há poucos leads: demasiada automação pode custar mais do que poupa | Em vigor: só entra o que tira uma tarefa ao Vicente |
| 12 dez | Um lead "Fora" atrasado aparecia à frente dos quentes no Hoje | Corrigida: nos atrasados manda a prioridade |
| 12 dez | Era possível copiar o rascunho com o espaço por preencher | Corrigida: copiar e abrir no email ficam bloqueados |
| 12 dez | Sem nome de negócio, o rascunho dizia "em nome de" seguido da própria pessoa | Corrigida |
| 12 dez | O passo inicial é calculado na leitura, não gravado na entrada | Aceite: nenhum lead se perde se faltar a migração |
| 12 dez | Os atalhos de data gravam também o texto do passo que estiver a meio | Aberta |
| 12 dez | Duas abas a editar o mesmo lead gravam por cima uma da outra | Aceite: só há um utilizador |
