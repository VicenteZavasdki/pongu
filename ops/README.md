# Operação: leads e CRM

O formulário (`functions/api/contacto.ts`) grava cada pedido válido na D1 e avisa por ntfy se for "Quente". O CRM é `/crm/` (`src/pages/crm/`, API em `functions/api/crm/`), atrás do Cloudflare Access.

## Montar (uma vez)

1. Criar a base e aplicar o SQL:
   ```sh
   npx wrangler d1 create pongu-leads
   npx wrangler d1 execute pongu-leads --remote --file=ops/d1/0001_leads.sql
   ```
2. No painel do projeto Pages `pongu` (Settings > Bindings, em Production e Preview): D1 database, nome `LEADS`, base `pongu-leads`.
3. Segredos (por ambiente, `--env` não existe no Pages: repetir no painel para Preview se for preciso):
   ```sh
   npx wrangler pages secret put NTFY_TOPIC --project-name pongu    # tópico longo e imprevisível
   npx wrangler pages secret put ACCESS_TEAM --project-name pongu   # só o nome: <nome>.cloudflareaccess.com
   npx wrangler pages secret put ACCESS_AUD --project-name pongu    # AUD tag da aplicação Access
   ```
4. Zero Trust > Access > Applications > Self-hosted, com os destinos `pongu.pt/crm*` e `proposta.pongu.pages.dev/crm*`, e também `/api/crm` nos dois domínios (sem isto a página abre sem dados). Política Allow só para o email do Vicente. Copiar a AUD tag para `ACCESS_AUD`.
5. Instalar a app ntfy no telemóvel e subscrever o mesmo tópico.

Sem `ACCESS_TEAM`/`ACCESS_AUD` o `/crm/` responde sempre 403. Sem `LEADS` o formulário continua a funcionar, só não guarda.

## Testar no preview

```sh
npm run deploy:preview
```

Abrir https://proposta.pongu.pages.dev/contacto/ e enviar um pedido fictício (nome "Teste", zona Amarante, prazo "Já", email `teste@exemplo.pt`). Esperar: email em ola@pongu.pt, notificação ntfy "Lead quente" sem contactos, linha em `/crm/` (depois do login Access) com estado `novo`. Mudar o estado e confirmar que grava. Apagar a linha de teste:

```sh
npx wrangler d1 execute pongu-leads --remote --command "DELETE FROM leads WHERE contacto='teste@exemplo.pt'"
```

## Preview separado da produção

O preview usa a base `pongu-leads-preview` e não tem `RESEND_API_KEY`: um envio de teste grava o lead na base de teste, responde bem e manda ao telemóvel o aviso "Email falhou", o que é esperado. Aplicar cada migração de `ops/d1/` primeiro nessa base e só depois na de produção, com cópia antes (`npx wrangler d1 export pongu-leads --remote --output <fora do repositório>`).

## Apagar um lead fora do prazo

O Hoje mostra um cartão quando há leads sem contacto há 2 anos (clientes não contam). O CRM não apaga nada: decide o Vicente, lead a lead, com o número que aparece na ficha. Não tem volta, e o email original na caixa de correio apaga-se à parte.

```sh
npx wrangler d1 execute pongu-leads --remote --command "DELETE FROM notas WHERE lead_id=N; DELETE FROM historico WHERE lead_id=N; DELETE FROM leads WHERE id=N"
```

## Resumo no terminal

`npm run inbox` lê a base de produção (só leitura, com a sessão do wrangler) e mostra a mesma linha do resumo diário: contagens, sem nomes nem contactos.

## Resumo diário (Worker `pongu-resumo`)

Uma linha por dia no ntfy, só com contagens, às 8h no inverno e às 9h no verão (o cron da Cloudflare só usa UTC). Dia sem nada para fazer não envia. Código em `ops/resumo/`. Publicar só com o ok do Vicente:

1. `npx wrangler d1 info pongu-leads` mostra o ID; pô-lo em `database_id` **sem fazer commit**.
2. `npx wrangler deploy -c ops/resumo/wrangler.jsonc`
3. `npx wrangler secret put NTFY_TOPIC -c ops/resumo/wrangler.jsonc` (o mesmo tópico do formulário).
4. Repor `PREENCHER` no ficheiro.

Desligar: `npx wrangler delete -c ops/resumo/wrangler.jsonc`. Não toca na base de dados.
