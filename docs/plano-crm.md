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
| Cliente | Tarefas em sequência: entregar o trabalho, pedir avaliação no Google, pedir autorização para o antes/depois. Revisão mensal do Google, do horário e do menu |
| Perdido | Motivo opcional, para aprender com ele |

## Fila

- [x] 1. Coerência: "o lead" no masculino, Pipeline por estado no telemóvel, seletor discreto, barra inferior, dados de demonstração fora do pacote de produção
- [x] 2. Próximo passo e data (`ops/d1/0003_passos.sql`, API, ficha, Hoje ordenado por data)
- [x] 3. Rascunhos por modelo na ficha (novo, fora da zona, seguimento de proposta, pedido de avaliação), com botão copiar
- [x] 4. Caça aos bugs: API e SQL reais num servidor local com login simulado (`founder/crm-banco-ensaio.ts`, fora do git); percorrer todos os ecrãs, botões, erros de rede, sessão expirada, textos longos e duplo clique; cada bug corrigido deixa um teste
- [x] 5. Aguentar mil no ecrã: a API devolve todos os leads abertos e as listas mostram 50 de cada vez, com "Mostrar mais" (testado com 1600)
- [x] 6. Uma pessoa só: Hoje mostra no máximo 3 leads novos para responder, além das conversas e visitas marcadas; o resto em "Quando houver tempo"; pedidos repetidos do mesmo contacto juntos num lead, sem apagar nada; ações em grupo (adiar, mudar estado)
- [ ] 6b. (espera pelas folgas do Vicente) Agenda por horas: 6 horas por dia para a Pongu. Conversa = 30 min, visita = 2 h (com deslocação), respostas = 30 min reservados por dia. Máximos: 3 conversas e 2 visitas. Valores num único sítio do código. Dia cheio avisa e sugere o dia livre seguinte; dias indisponíveis marcados à mão; conversa à distância antes da visita
- [ ] 6c. (espera pelo 6b) Entrega protegida: 2 h 30 por dia reservadas para clientes enquanto houver trabalho por entregar, o que deixa 2 conversas e 1 visita; sem trabalho por entregar, a agenda abre até aos máximos. Trabalho de clientes aparece no Hoje antes de leads novos
- [x] 7. "Fora" sem trabalho manual: fila própria, rascunho pronto, fecho sugerido ao fim de 14 dias sem resposta, com confirmação do Vicente
- [x] 8. (construído, por publicar) Worker com Cron Trigger: uma linha diária no ntfy só com contagens, sem nomes
- [x] 9. Tarefas ao passar a cliente, uma de cada vez: entregar, pedir avaliação, pedir autorização para o antes/depois e revisão mensal. "Marcar como feito" na ficha avança e deixa uma nota
- [x] 10. Números do funil (vista "Números"): origem, até onde chegou cada lead, tempo até à primeira resposta
- [x] 11. Comando `npm run inbox`: as contagens do Hoje no terminal ou no Claude Code, sem nomes nem contactos
- [x] 12. Avaliações novas no Google de clientes: investigado, nada a construir. O aviso por email do próprio Perfil da Empresa é gratuito: ligá-lo em cada cliente (Notificações, atividade dos clientes). A [API do Perfil da Empresa](https://developers.google.com/my-business/content/faq) pede aprovação da Google por projeto, e a [Places API](https://developers.google.com/maps/billing-and-pricing/pricing) é paga acima de um limite mensal
- [x] 13. Prazo de 2 anos da Política de Privacidade: cartão no Hoje e aviso na ficha quando um lead o passa; apagar é à mão (`ops/README.md`)
- [x] 14. Acrescentar negócio à mão (visitas): botão no Hoje, entra em Conversa com origem Visita

## Só com o ok do Vicente

Feito a 12 dez com o ok dele: migrações `0002` e `0003` em produção, `/api/crm` no Access, base e email do preview separados, preview publicado.

Feito a 29 dez por ordem dele: PR #74 no `main` e CRM em produção. A migração `0004` já estava nas duas bases; cópia de segurança tirada antes.

- Migrações seguintes, novas publicações em produção e o Worker do resumo (`ops/README.md`)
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
| 12 dez | O preview usa a base e o email de produção: testar lá suja dados reais | Corrigida: base própria e sem chave do Resend |
| 12 dez | `/api/crm` não está no Access: a página real abriria sem dados | Corrigida |
| 12 dez | Mandar leads ao Claude para escrever rascunhos é um novo destino de dados pessoais e pode obrigar a mudar a Política de Privacidade | Evitada: modelos fixos primeiro |
| 12 dez | Há poucos leads: demasiada automação pode custar mais do que poupa | Em vigor: só entra o que tira uma tarefa ao Vicente |
| 12 dez | Um lead "Fora" atrasado aparecia à frente dos quentes no Hoje | Corrigida: nos atrasados manda a prioridade |
| 12 dez | Era possível copiar o rascunho com o espaço por preencher | Corrigida: copiar e abrir no email ficam bloqueados |
| 12 dez | Sem nome de negócio, o rascunho dizia "em nome de" seguido da própria pessoa | Corrigida |
| 12 dez | O passo inicial é calculado na leitura, não gravado na entrada | Aceite: nenhum lead se perde se faltar a migração |
| 12 dez | Os atalhos de data gravam também o texto do passo que estiver a meio | Corrigida: o atalho muda só a data |
| 12 dez | Duas abas a editar o mesmo lead gravam por cima uma da outra | Aceite: só há um utilizador |
| 12 dez | Simulação com 1000 leads por responder: 949 atrasados numa só lista e a API só devolve 500 | Em parte: API e ecrã aguentam; escolher por onde começar é o item 6 |
| 12 dez | Resend gratuito: 100 emails por dia, 2 por pedido com email. Acima de 50 pedidos num dia o envio falha; o lead fica gravado, mas a pessoa vê um erro e repete | Corrigida: com o lead gravado a pessoa vê sucesso; acima de 30 leads em 24 h param as confirmações |
| 12 dez | Capacidade indicada pelo Vicente: 2 a 3 conversas e cerca de 2 visitas por dia, sozinho. É um máximo, não uma meta: falta contar a entrega aos clientes. Tempo indicado: 6 horas por dia | Aberta: itens 6b e 6c |
| 12 dez | Auditoria ao repositório: 15 pontos | Corrigidos no ramo, por publicar |
| 12 dez | Se mudar o estado falhasse, o erro ficava escondido atrás da ficha | Corrigida |
| 12 dez | Fechar a ficha apagava uma nota ou um passo a meio sem perguntar | Corrigida: pede confirmação. O rascunho editado ainda se perde sem aviso |
| 12 dez | Nomes compridos sem espaços alargavam a tabela e a ficha no telemóvel | Corrigida |
| 12 dez | A política de segurança bloqueava dois estilos do CRM | Corrigida, com teste automático |
| 12 dez | Os bugs de ecrã foram vistos no browser, mas só o da política de segurança ficou com teste automático | Aberta: testes de browser pedem uma dependência nova |
| 12 dez | Mostrar 50 de cada vez resolve a lentidão, não o trabalho: 939 atrasados continuam a ser 939, e o grupo "Hoje" fica abaixo de 50 atrasados | Aberta: item 6 |
| 12 dez | A API só devolve os 500 perdidos mais recentes: a pesquisa não encontra os mais antigos e o ecrã não avisa | Aberta |
| 12 dez | As listas por blocos foram testadas no browser, sem teste automático | Aberta: mesma razão dos testes de browser |
| 13 dez | O limite de 3 é por ecrã, não por dia: ao responder a um, aparece o seguinte | Aceite: contar respostas por dia fica para a agenda (6b) |
| 13 dez | Entre quentes, o mais antigo aparece antes do que entrou hoje, que talvez ainda esteja à espera | Aberta: rever com leads reais |
| 13 dez | Os pedidos repetidos juntam-se só no Hoje e na ficha; Pipeline, Leads e os cartões de contagem continuam a contar todos | Aceite: nenhum registo é alterado nem apagado |
| 13 dez | As ações em grupo não têm "desfazer"; mudar o estado pede confirmação e fica no histórico, adiar não | Aberta |
| 13 dez | O item 6b conta com 6 horas por dia para a Pongu, mas com o horário atual do Vicente são bem menos | Aberta: confirmar as folgas antes de construir 6b e 6c |
| 13 dez | Um "Fora" só começa a contar os 14 dias quando o Vicente o passa a "Conversa" depois de responder; se se esquecer, fica na fila "Fora" | Aceite: o CRM não lê os emails enviados |
| 13 dez | Os "Fora" que já estavam em conversa antes desta mudança mantêm o passo antigo | Aceite |
| 13 dez | A fila foi pensada para pedidos do formulário, mas os primeiros clientes devem vir de visitas, e não há forma de acrescentar um negócio à mão | Corrigida a 22 dez: item 14 |
| 13 dez | O plano grátis dá 10 ms de processador por execução. Medido neste PC: 11 a 17 ms com 1500 leads abertos | Aceite: com poucas centenas sobra folga; rever antes de chegar a mil |
| 13 dez | Num dia sem nada para fazer não chega aviso, e isso parece igual a uma avaria | Aceite: um aviso diário vazio deixa de ser lido; as falhas ficam no registo do Worker |
| 13 dez | O resumo conta leads do formulário, e ainda não há leads reais | Aberta: não publicar antes de haver uso diário do CRM |
| 13 dez | Com o passo seguinte igual ao atual, "Marcar como feito" dizia "Feito" mesmo quando a gravação falhava | Corrigida. Vista no browser, sem teste automático |
| 13 dez | Os prazos (14 dias para entregar, 3 para cada pedido, 30 para rever) são palpites: ainda não houve nenhum cliente | Aberta: rever com o primeiro cliente |
| 13 dez | Só há um passo de cada vez: um passo escrito à mão a meio da sequência segue para a revisão mensal e salta os pedidos que faltavam | Aceite: a alternativa pede uma tabela nova |
| 13 dez | O tempo até à primeira resposta mede quando o Vicente muda o estado, não quando envia a mensagem | Aceite: o CRM não lê os emails enviados |
| 13 dez | Um lead movido por engano para uma etapa à frente fica a contar nela, mesmo que volte atrás | Aberta: rever se acontecer |
| 13 dez | A origem é opcional no formulário: sem ela o lead conta como "Não indicada", e a campanha do link ainda não entra nos números | Aberta: depende da migração 0004 |
| 13 dez | Sem leads reais, esta vista ainda não ajuda a decidir nada | Aberta |
| 13 dez | O `npm run inbox` só foi corrido numa base local: o ciclo não pode ler a de produção | Aberta: o Vicente corre-o uma vez |
| 13 dez | O `inbox` mostra contagens, não a lista: no Claude Code, nomes e contactos iriam para o modelo | Aceite: para ver quem é, abrir o Hoje |
| 13 dez | O aviso dos 2 anos conta entrada, estado e notas: uma chamada sem nota não conta como contacto | Aceite |
| 13 dez | Quem foi cliente e passou a "Perdido" também aparece no aviso, mas tem outro prazo na Política | Aberta: confirmar no histórico da ficha antes de apagar |
| 13 dez | Item 12: não foi confirmado na ajuda oficial se um gestor, e não só o proprietário, recebe o email de avaliações novas | Aberta: ver no primeiro cliente |
| 22 dez | A Política de Privacidade só fala dos dados do formulário; com o item 14 o CRM guarda também dados recolhidos em visitas | Aberta: rever o texto com o Vicente antes de publicar |
| 22 dez | Depois de criado, o nome, a pessoa e o contacto não se podem corrigir na ficha: um telefone que só chega depois tem de ir para uma nota | Aberta: ver se faz falta nas primeiras visitas |
| 26 dez | Formulário de três perguntas: tipo e prazo entram vazios na base e a ficha mostra "Não indicado" | Aceite: testado do pedido até à leitura no CRM, com e sem a 0004 |
| 26 dez | Marcar um pedido repetido como "Perdido" escondia o outro do Hoje | Corrigido: um perdido já não junta pedidos novos |
| 26 dez | Se a base falhar e o email seguir, o pedido faltava no CRM sem ninguém saber | Corrigido: aviso "Lead apenas no email" no telemóvel, sem dados da pessoa |
| 26 dez | Se a ligação cair depois de gravar, a pessoa repete e entram duas linhas | Aceite: o Hoje junta-as; nenhum pedido se perde |
