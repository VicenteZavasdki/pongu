# Especificação: o que acontece depois do envio (F7 a F10) e verificação legal

Data: 10 dez 2026. Nada foi alterado no repositório. Números de linha referem-se ao estado atual do `main` (com as alterações por commitar de `docs/`, `scripts/estado.mjs` e `src/pages/index.astro`, que não tocam nestes ficheiros).

Pressuposto: F2 a F5 (nome do negócio, zona, prazo, origem) ainda não existem no código. F9 depende de F3 e F4. Esta spec define os valores que essas perguntas têm de ter.

---

## 0. Resumo das decisões e problemas encontrados

1. **Base legal**: art. 6.º, n.º 1, al. b) é adequada para o formulário (pedido de primeira conversa e proposta = diligência pré-contratual a pedido do titular). Sem caixa de consentimento. O email de confirmação é parte do mesmo tratamento, desde que **não tenha conteúdo promocional**.
2. **Cookies/sessionStorage**: a Política de Cookies diz hoje "não instala cookies nem tecnologias semelhantes". O sessionStorage (F7) é uma tecnologia semelhante. Esse texto **passa a ser falso** quando F7 sair. Tem de ser reescrito no mesmo deploy (secção 4).
3. **Termos, entidade RAL**: o texto atual manda o consumidor para o CICAP. O CICAP cobre a Área Metropolitana do Porto e **Amarante não consta da lista** dele (cicap.pt). A entidade com competência territorial sobre Amarante é, segundo os relatórios do TRIAVE, o TRIAVE (desde 2020; Despacho n.º 7237/2023). Além disso, desde o DL 102/2017 só há dever de informar sobre RAL para fornecedores **vinculados** a uma entidade. Ver secção 7.
4. **Livro de Reclamações Eletrónico**: o rodapé já tem a ligação a livroreclamacoes.pt e os Termos também. A lei exige "local visível e de forma destacada". Cumpre no mínimo; recomenda-se o botão oficial. O registo do Vicente na Plataforma Digital não é verificável a partir do código.
5. **Risco principal de F8**: alguém escreve o email de outra pessoa. Mitigação sem captcha: email só em texto simples, sem conteúdo livre do atacante (só primeiro nome filtrado), sem promoção, com instrução de apagamento, e falha da confirmação nunca falha o pedido (secção 2.3).
6. **Gap na regra do plano (F9)**: o plano não diz o que fazer com "zona Outro + Nos próximos meses". Proposta: morno (secção 3.1). Decisão do Vicente.
7. **Quota Resend**: plano gratuito = 100 emails/dia e 3000/mês. Com F8, cada pedido gasta 2 emails, logo 50 pedidos/dia no máximo, e abuso da confirmação pode esgotar a quota e travar as notificações internas (secção 2.3).

---

## 1. Documentação do Resend (confirmada em docs atuais)

Fonte: Context7 (`/websites/resend`, que serve as páginas resend.com/docs) e resend.com/docs.

| Tema | O que a documentação diz |
|---|---|
| Endpoint | `POST https://api.resend.com/emails`. Obrigatórios: `from`, `to`, `subject` e `html` ou `text`. |
| `to` | string ou array, **máx. 50**. |
| `reply_to` | string ou string[]. Nome do campo na API REST: `reply_to` (nos SDKs Node é `replyTo`). A API não indica máximo. O código atual já usa `reply_to` em string, o que é válido. |
| `headers` | objeto de cabeçalhos personalizados (serve para `Auto-Submitted`). |
| `text` | texto simples; se faltar, é gerado a partir do `html`. |
| Idempotência | cabeçalho `Idempotency-Key`: único por pedido, expira em 24 h, máx. 256 caracteres; repetir com o mesmo corpo devolve a primeira resposta; falhas não ficam guardadas. |
| Rate limit | por omissão **10 pedidos por segundo por equipa**, janela de 1 s, sem rajada extra; excesso devolve 429 `rate_limit_exceeded`. |
| Quotas (plano gratuito) | **100 emails/dia** (reinicia às 00:00 UTC) e **3000/mês**. Contam emails enviados e recebidos. Excesso devolve 429 `daily_quota_exceeded` ou `monthly_quota_exceeded`; o Resend **não põe em fila nem repete**. |
| Reputação | taxa de bounce abaixo de **4 %**, taxa de spam abaixo de **0,08 %**; acima disso o envio pode ser pausado temporariamente. |
| Transacional | emails transacionais estão geralmente isentos de ligação de cancelamento de subscrição (função: confirmar, repor palavra-passe, confirmar encomenda). |
| Domínio | `site@pongu.pt` tem de estar verificado (já é o caso do envio interno). |

Consequências para o desenho:
- 2 chamadas por pedido a 10 req/s por equipa: sem risco para o volume de um site pequeno.
- Cada confirmação para um endereço inexistente gera bounce. Sem lista de supressão própria, um atacante que submeta endereços falsos contra o limite por IP pode subir a taxa de bounce. O limite atual (5 pedidos por 10 min por IP, em memória do isolate) mitiga pouco; ver 2.3.
- A confirmação deve ir **depois** do email interno e a sua falha deve ser ignorada.

---

## 2. F8: email de confirmação ao requerente

### 2.1 Quando envia
- Só se `meio === 'email'` (se escolheu telefone, não há endereço; o ecrã final F10 serve de confirmação).
- Só depois de o email interno ter sido aceite pelo Resend (`res.ok`).
- Não envia se o domínio do email for `pongu.pt` (evita auto-envio e ciclos).
- Falha da confirmação (rede, 4xx, 5xx, 429): `console.error('contacto: falha na confirmação', status)` (sem dados do pedido) e a resposta ao browser continua `{ ok: true }`. O pedido já foi entregue ao Vicente.
- Envio `await` dentro de `try/catch` (não `waitUntil`), porque `scripts/contacto.test.ts` chama `tratar` sem `waitUntil`.

### 2.2 Chamada à API
```ts
await fetch('https://api.resend.com/emails', {
  method: 'POST',
  headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
  body: JSON.stringify({
    from: `Pongu <${from}>`,
    to: [r.contacto],
    reply_to: DESTINO,                       // ola@pongu.pt: a pessoa responde ao Vicente
    subject: 'Recebemos o seu pedido',       // constante: nunca texto do utilizador
    text: textoConfirmacao(r),               // só texto simples, sem html
    headers: { 'Auto-Submitted': 'auto-generated' },
  }),
});
```
Notas:
- Assunto constante, para não haver injeção de cabeçalhos nem texto abusivo no assunto.
- Sem `html`: sem ligações clicáveis controladas pelo atacante, sem pixel de abertura.
- `Auto-Submitted: auto-generated` (RFC 3834) pede a auto-respondedores que não respondam.
- `from` usa o nome "Pongu" (não "Site PONGU"). O interno mantém "Site PONGU".

### 2.3 Riscos e mitigações (abuso do email de outra pessoa, sem captcha)

| Risco | Mitigação |
|---|---|
| Alguém escreve o email de A e A recebe uma mensagem que não pediu | Texto neutro e curto; diz porque recebeu, como pedir apagamento e que não receberá mais nada. Sem promoção (assim não é comunicação de marketing não solicitada). |
| Atacante usa o campo `nome` para injetar insultos, phishing ou um URL numa mensagem enviada do domínio da Pongu | Só se usa o **primeiro nome**, máx. 30 caracteres, validado por `/^[\p{L}][\p{L}'’-]{0,29}$/u`. Se falhar, a saudação é "Olá." sem nome. A `mensagem` livre **nunca** é repetida. Sem html. |
| Exposição de dados do requerente a um terceiro | O resumo só repete escolhas de listas fechadas (negócio, áreas, zona, prazo). Nunca repete telefone, mensagem, nome do negócio nem apelido. |
| Esgotar a quota diária (100) e travar as notificações internas | Interno enviado primeiro. Limite por IP existente (5 por 10 min). Acrescentar limite por destinatário em memória do isolate (mesmo padrão que `pedidosPorIp`): máx. 1 confirmação por endereço por hora; a segunda não envia a confirmação, mas o pedido segue normal. Limite: melhor esforço, não partilhado entre isolates. Se houver abuso real, passar a limite persistente (KV ou regra de rate limiting da Cloudflare; não verificado se o binding está disponível em Pages). |
| Bounces a subir a taxa acima de 4 % | O Resend suprime endereços que deram bounce; vigiar a página Metrics. Rever ao fim de 10 pedidos (fase 7 do plano). |
| Obrigação de informar o terceiro (art. 14.º RGPD) | O primeiro contacto com ele é este email; o n.º 3, al. b) permite informar "o mais tardar no momento da primeira comunicação". Por isso o email leva identificação do responsável, finalidade, ligação à Política de Privacidade e o pedido de apagamento. |
| Ciclo de emails | `Auto-Submitted`, e não enviar para `@pongu.pt`. |
| Double opt-in (clicar para confirmar antes de o pedido contar) | Rejeitado: exige estado persistente, um endpoint novo e mais atrito. Fora do âmbito. |

### 2.4 Texto exato do email

Assunto: `Recebemos o seu pedido`

Remetente: `Pongu <site@pongu.pt>`. Responder para: `ola@pongu.pt`.

Corpo (texto simples). `{nome}` = primeiro nome validado; sem nome válido a primeira linha é `Olá.`. As linhas de zona e prazo só existem depois de F3 e F4; até lá omitem-se.

```
Olá, {nome}.

Recebemos o seu pedido de contacto feito em pongu.pt. Obrigado.

O que acontece a seguir:
1. Respondemos normalmente no próximo dia útil, por este email.
2. Marcamos uma primeira conversa, gratuita e sem compromisso.
3. Se fizer sentido, segue uma proposta escrita.

Guardámos estas respostas:
Negócio: {Restauração}
A melhorar: {Presença online e website · Reservas e encomendas}
Zona: {Amarante}
Prazo: {Já}

Quer acrescentar ou corrigir alguma coisa? Responda a este email.

Não fez este pedido? Responda a dizer que não foi você e apagamos o pedido.

Usamos estes dados apenas para responder ao seu pedido e guardamo-los até 2 anos. Responsável: Pongu, Amarante. Política de Privacidade: https://pongu.pt/privacidade/

Vicente, fundador
Pongu, Amarante
ola@pongu.pt
```

Verificado contra DESIGN.md: sem travessões (nem – nem —), assinado "Vicente, fundador", sem NIF nem nome completo, sem preço, "primeira conversa gratuita", sem promessa de experiência. O ponto médio " · " já é usado no resumo do formulário. Não há "Tasca" nem outro link promocional: é intencional (ver 2.3 e secção 6.1).

A promessa "no próximo dia útil" é a mesma que o site já faz (`contacto.astro:109`) e igual para todos os pedidos, para a classificação (secção 3) nunca ser revelada nem gerar um "não servimos a sua zona" automático.

### 2.5 Alterações por ficheiro (F8)

`functions/api/contacto.ts`
- L13 (a seguir a `DESTINO`): acrescentar `const MAX_CONFIRMACOES_HORA = 1;` e um `Map` `confirmacoesPorEmail` igual ao de `pedidosPorIp` (L23-33), chave = email em minúsculas.
- Após L125: acrescentar `primeiroNome(nome)` (regex acima) e `compor` de confirmação (`textoConfirmacao(p)`), ambos exportados para teste.
- L167-183: o bloco `try` continua a enviar o interno. Depois de `if (!res.ok) throw`, e ainda dentro do ramo `if (env.RESEND_API_KEY)`, chamar `confirmar(r, env, from)` num `try/catch` próprio que só regista `console.error('contacto: falha na confirmação', status)`.
- Tipo `Env` (L8-11): sem alterações (usa a mesma chave).

`design/formulario-contrato.md`: acrescentar uma linha em "Resposta": "se `meio=email`, a API envia também uma confirmação ao requerente; a sua falha não altera a resposta".

`scripts/contacto.test.ts`: ver secção 8.

---

## 3. F9: assunto do email interno com classificação

### 3.1 Regra (secção 3 do plano, completada)
Zona servida = `amarante`, `porto` ou `vila-real`. Fora = `outro`.

| Zona | Prazo | Classe | Nota |
|---|---|---|---|
| servida | `ja` | **Quente** | plano |
| servida | `proximos-meses` | **Quente** | plano |
| servida | `explorar` | **Morno** | plano |
| outro | `ja` | **Morno** | plano |
| outro | `proximos-meses` | **Morno** | **não está no plano**; proposta para decidir (alternativa: Fora) |
| outro | `explorar` | **Fora** | plano ("frio/fora") |

Resposta: Quente no mesmo dia útil; Morno e Fora no dia útil seguinte (o site promete "próximo dia útil"). "Fora" usa o modelo educado de `founder/` e **não é ignorado**.

Código:
```ts
export type Classe = 'Quente' | 'Morno' | 'Fora';
export function classificar(zona: string, prazo: string): Classe {
  if (zona !== 'outro') return prazo === 'explorar' ? 'Morno' : 'Quente';
  return prazo === 'explorar' ? 'Fora' : 'Morno';
}
```
Valores novos em `src/data/contacto.ts` (partilhados por página, script e API):
```ts
export const zonas = [['amarante','Amarante'],['porto','Porto'],['vila-real','Vila Real'],['outro','Outro']] as const;
export const prazos = [['ja','Já'],['proximos-meses','Nos próximos meses'],['explorar','Só a explorar']] as const;
```
`validar` deve rejeitar valores fora destas listas (`campo: 'zona'` e `campo: 'prazo'`), com `Object.hasOwn`, como já faz para `negocio` (L81).

### 3.2 Formato do assunto
```
[{Classe}] {Negócio} · {Zona} · {Prazo curto} · {Primeiro nome}
```
Prazo curto: `Já`, `Próximos meses`, `A explorar`. Exemplos:
- `[Quente] Restauração · Amarante · Já · Ana`
- `[Morno] Comércio · Outro · Próximos meses · Rui`
- `[Fora] Serviços · Outro · A explorar · Rui`

Regras: `linha()` (L108) em todos os campos livres; nome cortado a 40 caracteres; o nome do negócio (F2) **não** vai no assunto (comprimento e conteúdo livre), vai no corpo. A classe entre parênteses retos permite um filtro/etiqueta no Gmail (`subject:[Quente]`).

O assunto atual (L109) usa "—" (`Pedido de contacto — nome`). Não é texto visível do site, mas o novo formato elimina-o.

Corpo interno: acrescentar, antes de "Nome:", as linhas
```
Prioridade: Quente (responder no mesmo dia útil)
```
ou `Morno (responder no dia útil seguinte)` ou `Fora (responder no dia útil seguinte, com o modelo para fora da zona)`. Depois de "Tipo de negócio" acrescentar `Nome do negócio:`, `Zona:`, `Prazo:`, `Como nos conheceu:` (F2 a F5).

### 3.3 Alterações por ficheiro (F9)
- `src/data/contacto.ts`: acrescentar `zonas` e `prazos` (a seguir à L30).
- `functions/api/contacto.ts`: L6 importar `zonas, prazos`; L16-19 construir mapas `ZONAS`, `PRAZOS`; L72 estender `Pedido` com `zona`, `prazo`; L74-105 validar; L107-125 reescrever `compor` com `classificar`; exportar `classificar` e `compor`.
- `src/pages/contacto.astro` e `src/scripts/contacto.ts`: tratados na fase 3 do plano (F3 e F4). O corpo JSON (`contacto.ts:178-187`) passa a incluir `zona` e `prazo`; o fallback sem JS precisa de `<input type="radio" name="zona|prazo">` e `lerPedido` (L56-67) tem de os ler.

---

## 4. F7: guardar respostas em sessionStorage

### 4.1 Desenho
- Chave: `pongu:contacto:v1` (o `v1` permite invalidar o formato).
- Valor: `JSON.stringify({ ts: Date.now(), i: <índice do passo>, d: { nome, negocio, areas, zona, prazo, nomeNegocio, meio, email, telefone, origem, mensagem } })`.
- **Não guardar**: `website` (honeypot), `t` (tempo), nada de estado do servidor.
- Guardar contactos e mensagem? Sim: é o texto mais caro de reescrever, e fica só neste separador. Risco: computador partilhado (cafés, balcões). Mitigado pela duração (fecha o separador, apaga) e pelo prazo de 2 h.
- **Quando guardar**: nos eventos `input` e `change` do formulário (com atraso de 300 ms) e ao mudar de passo (`mostra`).
- **Quando restaurar**: no arranque, antes de `mostra(0, false)` (`contacto.ts:231`). Se `ts` tiver mais de 2 h, apagar e ignorar. Parâmetros do URL (F1: `?negocio=`, `?area=`, `?origem=`) **ganham** ao guardado.
- **Quando apagar**: (1) resposta `ok` do envio, antes de mostrar o ecrã final (`contacto.ts:198`); (2) valor com mais de 2 h, ao abrir; (3) o browser apaga ao fechar o separador. Não apagar em `pagehide` (impediria recarregar).
- Tudo dentro de `try/catch`: `sessionStorage` lança erro em alguns modos privados ou com armazenamento bloqueado; nesse caso o formulário funciona como hoje.
- Não afeta a CSP (`public/_headers`: sessionStorage não é regulado pela CSP) e não acrescenta scripts inline (a lógica vai em `src/scripts/contacto.ts`, que é módulo servido por `'self'`).
- Sem JS: não há F7 (o formulário sem JS mostra tudo numa página).

### 4.2 Enquadramento legal
O art. 5.º da Lei n.º 41/2004 abrange o armazenamento de informação **ou o acesso a ela** no equipamento terminal do utilizador; não se limita a cookies. Tem exceção para armazenamento "estritamente necessário" para fornecer um serviço da sociedade da informação **explicitamente solicitado** pelo utilizador (n.º 2, al. b) na redação de 2004 que li no Diário da República; a Lei n.º 46/2012 reescreveu o artigo, por isso citar só "artigo 5.º"). Guardar o que a pessoa escreve para a poupar a repetir, só neste separador, e apagar ao concluir, cabe nessa exceção segundo o parecer WP 194 do Grupo do Artigo 29 (cookies de "user input" de sessão, isentos). Por isso **não é preciso aviso de consentimento**, mas o texto "não usamos tecnologias semelhantes" tem de ser corrigido. Nota: o WP 194 não foi reaberto nesta sessão; confirmar antes de publicar se o Vicente quiser certeza total. A CNPD é a autoridade competente.

### 4.3 Texto exato a acrescentar

**`src/pages/cookies.astro`**

L5: `updated="10 de dezembro de 2026"` (ou a data do deploy).

L7 (substituir o parágrafo de "Usamos cookies?"):
> Não. Este site não instala cookies, não usa ferramentas de estatística, publicidade ou redes sociais e não o segue entre páginas ou visitas. Há uma única exceção, descrita mais abaixo, que não serve para o identificar.

L9 (substituir):
> A lei (Lei n.º 41/2004 e Regulamento Geral sobre a Proteção de Dados) só exige consentimento quando são guardados ou lidos dados no seu dispositivo que não sejam estritamente necessários para o serviço que pediu. Não usamos nada que exija consentimento, por isso não há nada para aceitar ou recusar.

Novo bloco, a seguir à L9 (antes de "Recursos externos"):
> `<h2>O formulário de contacto guarda as suas respostas no seu navegador</h2>`
> Enquanto preenche o formulário de contacto, o seu navegador guarda as respostas no armazenamento de sessão (sessionStorage), apenas neste separador, para não as perder se recarregar a página ou voltar atrás. Esses dados ficam no seu dispositivo, não nos são enviados e não servem para o identificar. São apagados quando envia o pedido, quando fecha o separador ou, ao abrir a página, se tiverem mais de duas horas. Como é necessário para o serviço que pediu, não precisa de consentimento.

L13 mantém-se.

**`src/pages/privacidade.astro`**

L5: `updated="10 de dezembro de 2026"`.

L9 (substituir pelo parágrafo completo):
> O site não tem contas, cookies nem estatísticas. Tem um formulário de contacto, que pede o seu nome, o tipo de negócio, o nome do seu negócio (se quiser), as áreas em que procura ajuda, a zona e o prazo, como nos conheceu (se quiser), o meio de contacto preferido (email ou telefone) e o respetivo endereço ou número e, se quiser, uma mensagem. Estes dados servem apenas para responder ao seu pedido: são enviados por email para {email} através da Resend, que atua como subcontratante, e não ficam guardados no site. Se escolher o email, enviamos-lhe de volta uma mensagem de confirmação, também através da Resend, com o resumo das suas escolhas. Não é publicidade e não o juntamos a nenhuma lista. Enquanto preenche o formulário, o seu navegador guarda as respostas temporariamente neste separador, para não as perder; não chegam até nós e são apagadas ao enviar ou ao fechar o separador (ver Política de Cookies). Se nos escrever diretamente, tratamos o endereço de email, nome, empresa e o conteúdo da mensagem. O alojamento (Cloudflare) regista dados técnicos de acesso, como o endereço IP, por motivos de segurança.

Novo parágrafo no fim de "Finalidades e fundamento" (L11):
> O email de confirmação faz parte da resposta ao seu pedido e tem o mesmo fundamento. Se alguém indicar o seu email por engano, pode pedir o apagamento do pedido respondendo a essa mensagem.

L15 (Subcontratantes): trocar "à Resend (envio por email dos pedidos do formulário)" por "à Resend (envio por email dos pedidos do formulário e das mensagens de confirmação)".

L19 (Decisões automatizadas), substituir por:
> Não tomamos decisões automatizadas nem criamos perfis com os seus dados. Usamos a zona e o prazo que indicou apenas para decidir a ordem em que respondemos; todos os pedidos são lidos e respondidos por uma pessoa.

**`src/pages/contacto.astro` L104** (a nota por baixo do botão, já prevista na secção 4 do plano):
> Usamos estes dados apenas para responder ao seu pedido e guardamo-los até 2 anos. Se escolher o email, enviamos-lhe uma confirmação. <a href="/privacidade/">Política de Privacidade</a>.

Nota para o Vicente: a Política de Privacidade não refere a transferência de dados da Resend para fora do EEE de forma específica (diz "alguns destes serviços podem transferir...", L15). Não verifiquei o enquadramento de transferência (DPA/DPF) da Resend; convém confirmar na documentação legal da Resend antes de publicar.

### 4.4 Alterações por ficheiro (F7, código)
`src/scripts/contacto.ts`
- Após L22 (`inT`): constantes `CHAVE`, `TTL = 2 * 60 * 60 * 1000`, funções `guardar()`, `restaurar()` e `limpar()` com `try/catch`.
- L168-229 (submit): chamar `limpar()` imediatamente depois de `j?.ok === true` (antes de L198 `limpaErros()`).
- L231: chamar `restaurar()` antes de `mostra(0, false)`; se restaurou, `mostra(<i guardado>, false)`.
- Em L155 (`input`) e no handler de `change`: `guardar()` com atraso.
- Dentro de `mostra` (L90): `guardar()` no fim.
- O índice `i` guardado tem de ser limitado a `PASSOS.length - 1` e **nunca** ao passo `resumo` se faltar algum campo (revalidar com `valida()` e voltar ao primeiro passo inválido).

---

## 5. F10: ecrã final com um passo seguinte

### 5.1 Regra (um só passo, o certo para cada pessoa)
| Condição | Passo seguinte |
|---|---|
| `prazo === 'ja'` (F4) | "Se é urgente, escreva-nos por WhatsApp: {whatsappTexto}" (`mensagem` de `src/data/contacto.ts`, o mesmo link que `Fim.astro:8` já usa) |
| senão, `negocio === 'restauracao'` | "Enquanto espera, veja a Tasca do Exemplo, uma demonstração de menu digital." → `/projetos/menu-digital/` |
| senão | "Enquanto espera, veja como trabalhamos." → `/como-trabalhamos/` |

DESIGN.md: um único pedido de contacto por ecrã visível, e o laranja só no passo de ação. Aqui só há **um** link e é secundário (estilo `.link`, não botão laranja), porque o pedido de contacto já foi feito. Sem preço, sem urgência inventada.

### 5.2 Texto exato do ecrã (`section[data-passo=feito]`)
- Título (`h2`, mantém-se): `Pedido recebido.`
- Parágrafo 1: `Obrigado, {nome}. Respondemos normalmente no próximo dia útil, pelo meio que escolheu.` Se `meio=telefone`: `Obrigado, {nome}. Respondemos normalmente no próximo dia útil, por telefone.`
- Parágrafo 2, só se `meio=email`: `Enviámos uma confirmação para {email}. Se não a encontrar, veja a pasta de spam.`
- Link (um dos três da tabela).

`{nome}` e `{email}` entram com `textContent` (nunca `innerHTML`), como o resto do script. Sem nome válido, omitir "{nome}" e começar em "Obrigado."

Sem JS (`#enviado`, `contacto.astro:18`): o servidor não sabe o que a pessoa escolheu (redirect 303), por isso o aviso fica genérico:
> Pedido recebido. Obrigado pelo seu contacto: vamos responder através do meio que escolheu. Enquanto espera, veja <a href="/como-trabalhamos/">como trabalhamos</a>.

### 5.3 Alterações por ficheiro (F10)
`src/pages/contacto.astro`
- L88-91: substituir o conteúdo de `section[data-passo=feito]` por: h2 (igual), `<p data-feito-texto></p>`, `<p data-feito-conf hidden></p>`, `<p class="seg"><a data-feito-link href="/como-trabalhamos/"></a></p>` (os textos e o `href` são preenchidos pelo script; o HTML por omissão é o caso genérico).
- L18: aviso do fallback sem JS como acima.
- L183-184 (CSS de `.feito`): `.feito .seg a { display:inline-block; padding-block:12px; min-height:44px; }` (alvo de toque, múltiplos de 4px).
- Importar `mensagem, whatsappTexto` no frontmatter e expô-los em `data-wa` e `data-wa-texto` no `<form>` (L14) para o script, que já lê `data-email`.

`src/scripts/contacto.ts`
- L198-207 (sucesso): antes de `feito.focus()`, preencher o texto e escolher o link com a regra de 5.1. L233-241 (`#enviado` com JS ativo): usar o texto genérico (não há respostas disponíveis; a menos que o sessionStorage ainda as tenha, não confiar nisso).
- Foco: o `section` do ecrã final já tem `tabindex="-1"` e `feito.focus()`; mantém-se (WCAG: foco no título do passo).

---

## 6. Verificação legal

### 6.1 Base legal e consentimento (fontes primárias e institucionais)
- **RGPD art. 6.º, n.º 1, al. b)** (texto oficial PT): o tratamento é lícito se "for necessário para a execução de um contrato no qual o titular dos dados é parte, ou para diligências pré-contratuais a pedido do titular dos dados". Confirmei o texto numa reprodução do RGPD (gdpr-text.com), porque o EUR-Lex bloqueou o acesso automático (resposta 202 com desafio WAF) e não consegui abrir o texto no próprio EUR-Lex.
- **Orientação do CEPD** (órgão da UE), guia para PME, "Tratar legalmente os dados pessoais": a base contratual aplica-se quando "um potencial cliente ou cliente pediu-lhe para fazer algo antes de celebrar um contrato", com o exemplo de pedir um orçamento; **não** se aplica a marketing. Um pedido de "primeira conversa" e "proposta escrita" encaixa. Consentimento obrigatório seria base errada e, sendo recusável, seria enganador (o tratamento é necessário para responder).
- **Caso limite**: se alguém escrever sem intenção de contratar (por exemplo, uma pergunta geral ou um jornalista), a base mais correta seria o interesse legítimo (al. f)). A Política de Privacidade já indica a al. f) para segurança. Opcional: acrescentar "ou, quando o contacto não visa um contrato, o nosso interesse legítimo em responder (al. f))". Não é obrigatório mudar.
- **Email de confirmação precisa de consentimento?** Não, desde que seja uma resposta ao pedido e **sem conteúdo promocional**. O consentimento prévio exigido pela Lei n.º 41/2004 (art. 13.º-A, introduzido pela Lei n.º 46/2012) é para comunicações de **marketing direto**; não consegui abrir o artigo 13.º-A no Diário da República (a cópia que obtive é a versão original de 2004), por isso esta frase assenta em fonte secundária. Regra prática, já aplicada ao texto 2.4: nenhum link para a Tasca, nenhum "conheça os nossos serviços", nenhum anúncio. Se um dia o Vicente quiser acrescentar isso, passa a precisar de consentimento.
- **Informação ao titular** (art. 13.º): a nota curta com ligação à Política de Privacidade (informação em camadas) é prática aceite; a Política já tem responsável, finalidades, fundamento, conservação, destinatários, direitos e direito de reclamação à CNPD. Falta apenas o que a secção 4.3 acrescenta (confirmação, sessionStorage, prazo de 2 anos junto ao botão).
- **Terceiro com email usado por engano** (art. 14.º, n.º 3, al. b)): informar "o mais tardar no momento da primeira comunicação". O email 2.4 cumpre (identidade, finalidade, política, apagamento).
- **Retenção**: "até 2 anos após o último contacto" (L13 da Política) tem de se manter igual à nota do formulário e ao email.

### 6.2 Livro de Reclamações Eletrónico (DL 156/2005, alterado pelo DL 74/2017)
Texto do art. 5.º-B (Diário da República, I série, n.º 118, 21 jun 2017, lido no PDF):
- n.º 1: o fornecedor ou prestador "é obrigado a possuir o formato eletrónico do livro de reclamações";
- n.º 2: "devem divulgar nos respetivos sítios na Internet, em local visível e de forma destacada, o acesso à Plataforma Digital";
- n.º 4: responder ao consumidor no prazo máximo de **15 dias úteis**.

Estado do site:
- `Rodape.astro:8`: ligação "Livro de Reclamações" para `https://www.livroreclamacoes.pt` na coluna Legal, com `rel="noopener"`, `target="_blank"` e aviso "(abre numa nova janela)". Presente em todas as páginas.
- `termos.astro:15`: repete a ligação no parágrafo "Reclamações e resolução de litígios".
- **Veredicto: cumpre o mínimo** (acesso à plataforma no sítio). A ligação está em texto pequeno na coluna Legal; "destacada" é discutível. Recomendação (opcional): usar o botão/ícone oficial do Livro de Reclamações, que o Portal disponibiliza para sites (um manual de uso do ícone existe, publicado pelas entidades fiscalizadoras; não o descarreguei do portal oficial), com `alt` "Livro de Reclamações" e o mesmo link, no rodapé. Alterar `Rodape.astro:8`; respeitar alvos de toque de 44 px e a regra de DESIGN.md.
- **Fora do código, só o Vicente pode confirmar**: que está **registado na Plataforma Digital** (livroreclamacoes.pt), que o email de contacto é o indicado no registo e que responde em 15 dias úteis.
- Dúvida de âmbito: o art. 2.º do DL 156/2005 refere "todos os fornecedores de bens e prestadores de serviços" com estabelecimento fixo e contacto com o público (e, segundo fonte secundária, a via digital também conta). A Pongu serve empresas (B2B) e talvez não tenha atendimento ao público. Se o âmbito é discutível, manter a ligação é o lado seguro: custa uma linha.

### 6.3 Entidade RAL (Lei n.º 144/2015, art. 18.º, alterado pelo DL 102/2017)
Texto atual do n.º 1 (Diário da República, DL 102/2017, de 23 ago 2017, lido no PDF): os fornecedores devem informar os consumidores "relativamente às entidades de RAL a que se encontram vinculados, por adesão ou por imposição legal decorrente de arbitragem necessária, e indicar o sítio eletrónico na Internet das mesmas". Antes do DL 102/2017 a redação era "entidades de RAL **disponíveis** ou a que se encontram vinculados" (texto de 2015, que também li). Portanto: **quem não está vinculado a nenhuma entidade não tem de indicar nenhuma.** O n.º 2 pede que a informação seja clara e facilmente acessível no sítio, se existir.

Estado do site (`termos.astro:15`): "Em caso de litígio de consumo, pode recorrer a uma entidade de resolução alternativa de litígios, como o Centro de Informação de Consumo e Arbitragem do Porto, CICAP (cicap.pt)."
Problemas:
1. **O CICAP não tem competência em Amarante** pela informação do próprio site do CICAP (lista de concelhos da Área Metropolitana do Porto, sem Amarante). Indicar uma entidade que não pode tratar o litígio induz em erro.
2. Os relatórios do TRIAVE indicam que Amarante e Baião entraram na sua área em 2020 e que o Despacho n.º 7237/2023, de 7 jul, fixou a competência territorial em 23 municípios incluindo Amarante. **Não consegui abrir o despacho nem uma lista oficial atual**; confirmar no Portal do Consumidor antes de citar o TRIAVE.
3. Não está claro se a Pongu está vinculada a alguma entidade. Se não estiver (cenário provável para uma consultoria a empresas), a informação não é obrigatória; o que existe hoje é voluntário mas pode ser errado.

Texto proposto para `termos.astro:15`, **escolher uma versão conforme a realidade** (decisão do Vicente):

Versão A (não vinculado, a mais provável):
> Pode apresentar reclamação no <a href="https://www.livroreclamacoes.pt" rel="noopener" target="_blank">Livro de Reclamações Eletrónico</a>. A Pongu presta serviços a empresas e profissionais e não está vinculada a nenhuma entidade de resolução alternativa de litígios de consumo. Se for consumidor, pode consultar as entidades disponíveis no <a href="https://www.consumidor.gov.pt" rel="noopener" target="_blank">Portal do Consumidor</a>.

Versão B (se o Vicente aderir ao TRIAVE ou outro): "...vinculada ao {nome da entidade} ({sítio})", com o sítio indicado.

Não pôr o CICAP em nenhuma das versões. Sem travessões.

### 6.4 Resumo do que o código atual já cumpre
| Obrigação | Onde | Estado |
|---|---|---|
| Identificação do responsável | `privacidade.astro:7`, `termos.astro:7` | Cumpre (exceção legal à regra do nome) |
| Fundamento art. 6.º, n.º 1, al. b) | `privacidade.astro:11` | Cumpre |
| Direito de reclamação à CNPD | `privacidade.astro:17` | Cumpre |
| Conservação 2 anos | `privacidade.astro:13` | Cumpre; falta junto ao botão (`contacto.astro:104`) |
| Cookies | `cookies.astro:7` | **Passa a estar errado com F7** |
| Livro de Reclamações Eletrónico | `Rodape.astro:8`, `termos.astro:15` | Cumpre o mínimo, reforçável |
| Informação RAL | `termos.astro:15` | **Entidade indicada não cobre Amarante** |

---

## 7. Casos de teste

### 7.1 Automáticos (`scripts/contacto.test.ts`, corre com `npm test`)
A base atual: `fetch` simulado a contar `envios` (L21-22).

**Os contadores existentes têm de mudar.** Com F8, um pedido válido por email passa a gastar 2 envios:
- L27: `assert.equal(envios, 1)` passa a `2`.
- L36: o caso sem JS usa `meio: 'telefone'` (sem confirmação): `envios` passa de 2 a **3**.

Novos casos:
1. `classificar` com as 9 combinações zona (amarante, outro) x prazo (ja, proximos-meses, explorar), mais `porto` e `vila-real` iguais a `amarante`. Esperado conforme a tabela 3.1.
2. `validar` rejeita `zona: 'lisboa'` e `prazo: 'amanha'` com `campo` correto.
3. Assunto interno: começa por `[Quente]`, não contém `—`, `–`, `\n`, `\r`; com `nome: "Ana\r\nBcc: x@y.pt"` o assunto não tem quebra de linha.
4. Confirmação enviada: o 2.º `fetch` tem `to: ['ana@exemplo.pt']`, `reply_to: 'ola@pongu.pt'`, `subject: 'Recebemos o seu pedido'`, `headers['Auto-Submitted'] === 'auto-generated'`, e **não** tem `html`.
5. Confirmação **não** enviada quando `meio: 'telefone'` e quando o email é `x@pongu.pt`.
6. Falha da confirmação não falha o pedido: `fetch` que devolve 500 só na 2.ª chamada, resposta `{ ok: true }`.
7. Falha do envio interno não envia confirmação e devolve `{ ok:false, erro:'envio' }`.
8. `primeiroNome`: `"Ana Silva"` dá `Ana`; `"http://x.pt"` dá vazio; `"<b>"` dá vazio; `"Maria-João"` dá `Maria-João`; `"A".repeat(40)` dá vazio.
9. O texto da confirmação não contém `—`, `–`, o telefone, nem a `mensagem` do pedido (colocar `mensagem: 'SEGREDO'` e verificar que não aparece).
10. Limite por destinatário: dois pedidos com o mesmo email em seguida (t válido): 2 envios internos, 1 só confirmação.

### 7.2 Manuais (com `npm run dev`, preferir `/verificar-telemovel` para a largura)
F7:
- Preencher até ao passo 4, recarregar: volta ao passo 4 com as respostas.
- Fechar o separador e abrir outro: formulário vazio.
- Enviar com sucesso, voltar atrás no navegador: formulário vazio, `sessionStorage` sem a chave (DevTools, Application).
- Alterar `ts` na chave para 3 h atrás e recarregar: ignora e apaga.
- `/contacto/?negocio=restauracao` com valor guardado diferente: ganha o URL.
- Modo privado do Safari ou armazenamento bloqueado: formulário funciona, sem erro na consola.
- A chave não contém `website` nem `t`.
F10:
- prazo "Já": mostra o link do WhatsApp com {whatsappTexto}; os outros mostram Tasca (restauração) ou "como trabalhamos".
- `meio=email`: aparece "Enviámos uma confirmação para {email}"; `meio=telefone`: não aparece.
- Nome com `<script>`: aparece como texto.
- Sem JS: `#enviado` mostra o aviso genérico com a ligação.
- Foco no ecrã final e anúncio por leitor de ecrã; link com alvo de toque de 44 px.
Email (só com chave Resend real e **o endereço do próprio Vicente**; não enviar a terceiros): chega, "Responder" vai para `ola@pongu.pt`, o texto não tem travessões, a ligação da política abre.
Build: `npm run build` (verifica travessões e privados no `dist/`; **não** cobre os emails, por isso os casos 3 e 9 acima).

---

## 8. Riscos finais
- A confirmação é código novo contra a Resend em produção: usar primeiro um preview (`/publicar`) e testar com um email do Vicente.
- Quota gratuita do Resend (100/dia): com 2 emails por pedido, 50 pedidos por dia. Hoje irrelevante; abuso é o risco real (2.3).
- Limite por destinatário e por IP são em memória do isolate: melhor esforço, não resolvem um atacante distribuído.
- Se o Vicente decidir "não" ao email de confirmação (secção 11 do plano), F8 sai e as alterações 2.x desaparecem; F7, F9 e F10 não dependem dele (F10 deixa de dizer "Enviámos uma confirmação").
- Publicar a Política de Cookies e F7 no mesmo deploy, nunca F7 antes.
- Não verificado: texto consolidado atual do art. 13.º-A da Lei 41/2004; art. 5.º da mesma lei na redação de 2012; WP 194 reaberto; despacho do TRIAVE; manual do ícone do LRE; enquadramento de transferências da Resend; se o binding de rate limiting da Cloudflare funciona em Pages.

---

## 9. Fontes

Resend
- https://resend.com/docs/api-reference/emails/send-email (parâmetros, `to` máx. 50, `reply_to`, `headers`, `text`)
- https://resend.com/docs/api-reference/introduction (limite 10 req/s por equipa)
- https://resend.com/docs/api-reference/rate-limit (quotas, 429)
- https://resend.com/docs/knowledge-base/account-quotas-and-limits (100/dia, 3000/mês; bounce < 4 %, spam < 0,08 %)
- https://resend.com/docs/api-reference/errors (`rate_limit_exceeded`, `daily_quota_exceeded`)
- https://resend.com/docs/knowledge-base/should-i-add-an-unsubscribe-link (transacionais)
- https://resend.com/docs/dashboard/emails/idempotency-keys (idempotência)

RGPD e proteção de dados
- https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:32016R0679 (texto oficial; **bloqueado ao acesso automático**, não consultado diretamente)
- https://gdpr-text.com/pt/read/article-6, https://gdpr-text.com/pt/read/article-13, https://gdpr-text.com/pt/read/article-14 (reprodução do texto oficial; art. 6.º n.º 1 al. b), art. 14.º n.º 3 al. b))
- https://www.edpb.europa.eu/sme-data-protection-guide/process-personal-data-lawfully_pt (CEPD, bases de licitude; pré-contratual; consentimento)
- https://www.cnpd.pt/ (autoridade; a página de licitude indicada na pesquisa devolveu "não encontrada"; não consegui citar uma página da CNPD)
- https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982 (Lei 58/2019, já citada no plano)

ePrivacy / cookies
- https://www.uc.pt/site/assets/files/475840/20040818_lei_41_protecao_privacidade_com_eletronicas.pdf (cópia do DR, Lei 41/2004, texto original de 2004, art. 5.º)
- https://diariodarepublica.pt/dr/detalhe/lei/46-2012-174793 (Lei 46/2012, que reescreveu o art. 5.º; não aberto)
- https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf (CEPD, Diretrizes 2/2023: âmbito do art. 5.º, n.º 3; o documento declara não tratar das exceções; não li o texto integral)
- https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf (WP 194, exceção para cookies de "user input"; de memória, não reaberto)

Livro de Reclamações e RAL
- https://www.amt-autoridade.pt/media/1405/decreto-lei-nº-74_2017-de-21-de-junho.pdf (cópia do DR: art. 5.º-B do DL 156/2005; art. 2.º)
- https://www.livroreclamacoes.pt (plataforma)
- https://amt-autoridade.pt/media/2283/lei-nº-144_2015-de-8-de-setembro.pdf (cópia do DR: Lei 144/2015, texto original do art. 18.º)
- https://www.amt-autoridade.pt/media/1708/decreto-lei-102_2017.pdf (cópia do DR: nova redação do art. 18.º, n.º 1)
- https://diariodarepublica.pt/dr/detalhe/decreto-lei/102-2017-108041482 (DL 102/2017 no DR)
- https://www.cicap.pt (área de competência do CICAP, sem Amarante)
- https://www.triave.pt/wp-content/uploads/2025/03/Plano_Atividades_2024.pdf e https://www.triave.pt/wp-content/uploads/2026/04/Relatorio-de-Atividades-2025.pdf (TRIAVE, Amarante na área; Despacho n.º 7237/2023)
- https://www.consumidor.gov.pt (Portal do Consumidor, lista de entidades RAL)
- https://www.garrigues.com/pt/pt-PT/news/obrigatoriedade-de-dispor-de-um-livro-de-reclamacoes-eletronico (secundária)
