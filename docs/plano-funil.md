# Plano do funil: de visitante a pedido validado

Pedido do Vicente (10 dez 2026): um percurso coerente em que cada página leva à seguinte, até ao formulário, e um formulário que não se abandona a meio e que já qualifica o contacto. Inclui o que se aproveita do "Guia de marca, preço, venda e Google" (frase da marca, perguntas de preço, guião de resposta, SEO local). Ainda não há código; isto é o plano.

## 1. Quem entra e por onde

| Entrada | Quem é | Página onde aterra | O que precisa de ver primeiro |
|---|---|---|---|
| Pesquisa pelo nome "Pongu" (ouviu de um parceiro) | Já confia um pouco, quer confirmar que é sério | `/` | Quem somos, onde estamos, prova (Tasca), forma de contactar |
| Pesquisa por serviço ("menu digital Amarante") | Tem um problema, não conhece a Pongu | `/restauracao/`, `/o-que-fazemos/` | O problema dele descrito, o resultado, o passo seguinte |
| Backlink (parceiro, diretório, artigo) | Curioso, frio | Qualquer página | O mesmo que acima + porquê confiar |
| Recomendação direta (link no WhatsApp) | Quente | `/` ou `/contacto/` | Contacto rápido |

Consequência: todas as páginas têm de funcionar como porta de entrada, não só a inicial.

## 2. O percurso (uma coisa leva à outra)

```
Entrada ──► 1. Reconhece o problema ──► 2. Vê a prova ──► 3. Percebe o método ──► 4. Pede contacto ──► 5. Recebe confirmação ──► 6. Primeira conversa
             (home, restauração,        (Tasca, projetos)   (como trabalhamos,      (formulário)          (página final +         (Vicente liga
              o que fazemos)                                 o que acontece depois)                        email automático)        ou escreve)
```

Regras de design para o percurso:
- **Cada página acaba com um só passo seguinte**, o da etapa seguinte do percurso, e o contacto. Hoje o `Fim` mostra sempre o mesmo; passa a ter o link "seguinte" por página (ex.: Restauração → ver a Tasca → como trabalhamos → contacto).
- **O CTA leva contexto.** Um botão de contacto em `/restauracao/` abre `/contacto/?negocio=restauracao` e o formulário já vem com essa resposta marcada (passo saltado, mas editável no resumo). Menos uma pergunta para quem já disse o que é.
- **A prova está perto do pedido.** Na página de contacto, ao lado do formulário (painel atual), uma linha de prova: o que a Tasca ganhou ou um projeto real quando houver.
- **Mesma linguagem visual em todo o percurso**: capas numeradas para etapas, o leque (Google, Menu, Mensagens) como resumo do serviço, laranja só no passo de ação.

## 3. O formulário

### O que a pesquisa diz
- Completar: ~66 % de quem começa um formulário termina; ~1 em 3 desiste ([CrazyEgg, dados Zuko](https://www.crazyegg.com/blog/form-statistics/)).
- Menos perguntas convertem mais: formulários de 10 perguntas completam ~28 % menos do que de 3 (dados Typeform, citados pela mesma fonte). Mais do que contar perguntas, conta o esforço de cada uma: escolher um cartão custa menos do que escrever.
- Telefone obrigatório aumenta a desistência (~37 % em testes B2B, fonte secundária). O nosso já está certo: a pessoa escolhe email **ou** telefone.
- Passos vs. página única: as provas são mistas. O que ajuda é guardar as respostas ao andar para trás (até +10 %, Zuko).
- Rótulos por cima do campo, nunca só placeholder; validação ao sair do campo, não enquanto se escreve; tirar o erro mal fica corrigido ([Baymard: rótulos](https://baymard.com/blog/mobile-forms-avoid-inline-labels), [Baymard: validação](https://baymard.com/blog/inline-form-validation)).
- Para qualificar sem assustar: necessidade, zona, prazo e origem do contacto são as perguntas que pequenos negócios de serviços usam; orçamento direto afasta ([Quo](https://www.quo.com/blog/inbound-lead-qualification/), [WPForms](https://wpforms.com/lead-qualification-checklist/)).

### O que já está bem (manter)
Passo a passo com barra de progresso, cartões em vez de listas, funciona sem JS, email ou telefone à escolha, resumo antes de enviar, "o que acontece depois", validação igual no browser e no servidor, anti-spam sem captcha.

### Mudanças propostas

| # | Mudança | Porquê |
|---|---|---|
| F1 | Pré-preencher pelo link (`?negocio=`, `?area=`) | Menos um passo para quem vem de uma página de serviço |
| F2 | Nova pergunta: **"Como chama o seu negócio?"** (opcional, junto ao nome) | Permite ao Vicente ver o Google e o menu antes de responder: a validação do contacto faz-se em 2 min, sem perguntar mais |
| F3 | Nova pergunta de cartões: **"Onde fica?"** Amarante / Porto / Vila Real / Outro | Filtra a zona de serviço sem rejeitar ninguém |
| F4 | Nova pergunta de cartões: **"Para quando?"** Já / Nos próximos meses / Só a explorar | Urgência; ordena a resposta do Vicente |
| F5 | Nova pergunta opcional: **"Como nos conheceu?"** Recomendação / Parceiro / Google / Redes / Outro | Saber que entradas funcionam, sem cookies de análise |
| F6 | Contador honesto em vez de só barra: "Pergunta 3 de 8, menos de 1 minuto" | Reduz a desistência a meio |
| F7 | Guardar as respostas no próprio browser (sessionStorage) se a pessoa fechar e voltar | Não perde o que escreveu; nada sai do aparelho |
| F8 | Email automático de confirmação para quem pede (via Resend) com o resumo e o prazo de resposta | Fecha o ciclo; prova que é real |
| F9 | Assunto do email interno com a classificação: `[Restauração · Amarante · Já]` | O Vicente vê a prioridade sem abrir |
| F10 | Página final com um passo: "Enquanto espera, veja a Tasca" ou o WhatsApp para urgências | O percurso não morre no "obrigado" |

Ordem das perguntas (cartões primeiro, escrever no fim, porque quem já respondeu a 4 cartões raramente desiste no email):
1. Tipo de negócio (saltado se vier no link)
2. O que quer melhorar
3. Onde fica
4. Para quando
5. Nome e nome do negócio
6. Como prefere o contacto + email/telefone
7. Como nos conheceu + mensagem (opcionais, no mesmo passo)
8. Resumo e enviar

Total: 8 passos, 2 de escrever obrigatórios. Hoje são 7 com 2 de escrever; o custo extra são 2 toques em cartões.

### Validar o contacto (do lado do Vicente)
Classificação simples no email interno, sem pontuações escondidas:
- **Quente**: zona servida + "já" ou "próximos meses".
- **Morno**: zona servida + "a explorar", ou zona "outro" + urgente.
- **Frio/fora**: fora da zona e a explorar. Resposta educada em modelo.
Regra de resposta: quente no mesmo dia útil, os outros no seguinte (o site já promete "próximo dia útil").

## 4. Regras legais e de acessibilidade

- **RGPD**: a base legal certa é a diligência pré-contratual (art. 6.º, 1, b), que a `/privacidade/` já usa. **Não** pôr caixa de consentimento obrigatória: seria base errada e mais um atrito. Manter a nota curta por baixo do botão com link (informação do art. 13.º em camadas) e acrescentar o prazo: "guardamos o pedido até 2 anos".
- A pergunta "Como nos conheceu?" é opcional e entra na mesma finalidade; a política não precisa de mudar. O email de confirmação (F8) é resposta ao pedido, não marketing.
- sessionStorage (F7) não é cookie de rastreio nem sai do aparelho; a Política de Cookies pode dizer isso numa linha.
- **Acessibilidade**: a Lei Europeia da Acessibilidade isenta microempresas, mas seguimos a WCAG 2.2 na mesma: alvos de toque ≥ 24 px (os cartões passam), não pedir de novo o que já foi respondido (3.3.7, o pré-preenchimento ajuda), erros anunciados (já há `role="alert"`), foco no título de cada passo.
- Livro de Reclamações eletrónico e entidade RAL: confirmar que estão no rodapé/termos (o rodapé já refere).

## 5. Frase da marca (de onde sai o texto do percurso)

Molde: **Para** ___ **que** ___, **somos** ___ **que** ___. **Ao contrário de** ___.

Rascunho para o Vicente corrigir:
> Para donos de restaurantes e pequenos negócios da zona de Amarante que não têm tempo para o digital, somos a consultoria local que vê o negócio de fora e trata do Google, do menu e das mensagens. Ao contrário de uma agência à distância, vamos ao negócio e conhecemos a restauração por dentro.

Teste (tem de passar nos dois):
- É verdade para tudo o que fazemos? Sim, se "trata" incluir comunicação e organização.
- Só a Pongu o pode dizer? Proximidade + experiência no setor (verdadeira, #6). Uma agência do Porto não diz o primeiro; uma ferramenta não diz o segundo.

As 4 perguntas do posicionamento, respondidas:
| Pergunta | Resposta da Pongu | Prova que temos / falta |
|---|---|---|
| Que problema, de quem? | Dono de restaurante ou pequeno negócio com Google desatualizado, menu antigo, pedidos espalhados | Tasca do Exemplo (demonstração) |
| Critério de comparação | Confiança e proximidade, mais do que preço | "Primeira conversa no seu restaurante" |
| Porque somos melhores nisso | Vamos lá; conhecemos o setor por dentro; nada avança sem aprovação | Sobre, Como trabalhamos |
| O que prova | **Falta**: um cliente real com antes/depois e uma avaliação | Sai do guião (secção 7, passo 7) |

Onde a frase entra: título e primeira frase de `/`, intro de `/restauracao/`, descrição do perfil Google, mensagem aos parceiros. Uma frase, repetida com as mesmas palavras.

## 6. Google e entradas (SEO local)

Objetivo: cada entrada da secção 1 tem uma página que responde ao que a pessoa pesquisou e a leva ao passo seguinte.

| Ação | Estado | Plano |
|---|---|---|
| Uma página por serviço | Só `/restauracao/` é dedicada; o resto está em `/o-que-fazemos/` | Criar `/perfil-google/` e `/menu-digital/` (a demonstração atual em `/projetos/menu-digital/` fica como prova, ligada daí). Páginas por cidade (Porto, Vila Real) só se o Search Console mostrar procura |
| Título serviço + cidade | Feito (docs/mapa-pesquisa.md) | Aplicar às páginas novas |
| Texto escrito por pessoa, >500 palavras | `/restauracao/` ~900; `/como-trabalhamos/` curta | Responder às perguntas que os donos fazem mesmo (ex.: "quanto tempo demora", "preciso de mudar de sistema?") |
| Links internos | Sem links partidos (build) | Cada página liga à seguinte do percurso (secção 2) e as de serviço ligam entre si; as páginas mais fortes (ver Search Console) ligam às que estão na página 2 |
| Perfil Google da Pongu | Por confirmar | Criar ou completar: categoria, zona servida, serviços, fotos, link para `/` |
| Avaliações | Nenhuma | Pedir a cada cliente (guião, passo 7) |
| Link de parceiro local | Nenhum | Cada parceiro liga para a página do serviço certo, com `?origem=parceiro-nome` para o formulário saber |
| Search Console | Por confirmar | Ligar; sem ele não se sabe que páginas estão quase no topo |

Cuidado: os números do vídeo (posição 100 → 3, limite de ~40 links) não estão verificados. Não guiar decisões por eles.

## 7. Depois do formulário: guião de resposta

"Atender é responder. Vender é conduzir." O formulário (secção 3) já dá ao Vicente o tipo, a zona, o prazo e o nome do negócio, para responder com algo concreto.

1. **Responder com algo do negócio deles**: "Vi o vosso perfil no Google: o horário de domingo está diferente do que dizem no Facebook." (Ver antes de responder: 2 minutos.)
2. **Fechar com uma pergunta que marca o passo**: "Posso passar aí terça ou quinta de manhã?" Nunca acabar em "diga alguma coisa".
3. **Na conversa**: perceber o problema, mostrar a Tasca, fazer as 4 perguntas de preço (secção 8).
4. **Proposta escrita** com o que fazemos, em quanto tempo e o preço, com a opção recomendada destacada.
5. **Se disser "vou pensar"**: "Ligo-lhe na sexta às 10h para saber, pode ser?" e ligar.
6. **Tirar objeções logo**: "Não precisa de mudar de sistema", "aprova tudo antes".
7. **Depois do trabalho**: pedir uma avaliação no Google e autorização para mostrar o antes/depois em Projetos. Volta a ser prova (secção 5) e avaliação (secção 6).

Fica de fora: urgência inventada ("só 2 vagas") e descontos de pacote. Não são verdade para a Pongu.

Modelos de resposta (quente, morno, fora da zona) ficam em `founder/` (fora do repositório público).

## 8. Preço: perguntar antes de decidir

Para a decisão pendente (mensalidade ou orçamento caso a caso). Na primeira conversa, depois de mostrar o que faríamos:
1. A que preço nem pensava nisto? (demasiado caro)
2. A que preço desconfiava da qualidade? (demasiado barato)
3. A que preço tinha de pensar, mas avançava? (caro mas aceitável)
4. A que preço achava um bom negócio? (pechincha)

O preço certo fica entre a pechincha e o caro mas aceitável. Com 5 a 10 respostas, levar o intervalo ao contabilista e à calculadora. Respostas guardadas em `founder/`, nunca no repositório. O site continua sem preço (DESIGN.md) até haver decisão.

## 9. O ciclo completo

```
Frase da marca ─► páginas e Google ─► visitante ─► formulário ─► resposta conduzida ─► conversa (+ perguntas de preço)
      ▲                                                                                        │
      └──────── prova (antes/depois, avaliação) ◄── cliente satisfeito ◄── proposta ◄──────────┘
```

## Especificações detalhadas (10 dez, subagentes)

Cada fase tem uma especificação com texto exato, alterações por ficheiro (file:line) e testes:
- `docs/funil/percurso.md`: passo seguinte por página, props novas do `Fim.astro`, mapa de links.
- `docs/funil/formulario.md`: 7 perguntas + resumo, pré-preenchimento por link, contador, testes.
- `docs/funil/pos-envio.md`: email de confirmação (Resend), assunto classificado, sessionStorage, ecrã final, verificação legal.
- `docs/funil/seo.md`: `/perfil-google/`, `/menu-digital/`, reforço de `/como-trabalhamos/`, perfil Google e Search Console.

Correções ao plano vindas das especificações:
- Contador "Pergunta X de 7" (o resumo não conta).
- Ids de área diferentes entre `conteudo.ts` e `contacto.ts` (`apresentacao`/`presenca`, `captacao`/`reservas`): acertar antes do pré-preenchimento.
- F7 torna falsa a frase da Política de Cookies ("nem tecnologias semelhantes"): texto novo sai no mesmo deploy.
- Resend gratuito: 100 emails/dia; com confirmação, no máximo 50 pedidos/dia.
- Termos indicam o CICAP como entidade RAL, que provavelmente não cobre Amarante.
- Rich results de FAQ do Google acabaram (mai 2026): sem `FAQPage` nas páginas novas.
- "Menu digital" disputado por 3 URLs: a página nova fica com o termo, a demonstração passa a "Demonstração de menu digital".
- Comentário errado em `contacto.astro:8` (hash da CSP não está em `public/_headers`).

## 10. Fases

1. **Frase da marca**: o Vicente fecha a frase (secção 5). Sem ela, o texto das fases 2 e 4 é provisório.
2. **Percurso**: `Fim` com passo seguinte por página; CTAs com contexto (F1); links internos entre serviços.
3. **Formulário**: F2 a F6 e nova ordem. Atualizar `src/data/contacto.ts`, a API e `npm test`.
4. **Páginas de serviço**: `/perfil-google/`, `/menu-digital/`, reforço de `/como-trabalhamos/`.
5. **Depois do envio**: F7 a F10; modelos de resposta em `founder/`.
6. **Fora do site** (Vicente): perfil Google, Search Console, pedir links aos parceiros, perguntas de preço nas conversas.
7. **Medir sem cookies**: envios por "Como nos conheceu?" e por `?origem=`; rever ao fim de 10 pedidos.

## 11. Decisões do Vicente (10 dez)
- Frase da marca: usar o rascunho, marcada como provisória.
- Formulário: todas as perguntas novas; zonas Amarante, Porto, Vila Real, Outro; fora da zona + próximos meses = morno; "Prefiro não dizer" na origem; sem "menos de 1 minuto".
- Email de confirmação: sim, assinado "Vicente, fundador".
- Páginas /perfil-google/ e /menu-digital/: sim; "conhecemos o setor por dentro" não se repete nelas.
- Entidade RAL: TRIAVE (o Vicente ainda tem de aderir).
- Perfil Google e Search Console: já existem. Livro de Reclamações: falta registar na plataforma digital.
- Entrega: subagentes em worktrees, um PR e preview; produção só com ordem do Vicente.

Por fazer pelo Vicente (fora do site): aderir à TRIAVE; registar na plataforma do Livro de Reclamações; ligar o perfil Google ao site e submeter o sitemap no Search Console quando as páginas novas estiverem no ar.

Fontes: [CrazyEgg, estatísticas de formulários](https://www.crazyegg.com/blog/form-statistics/) · [Baymard, rótulos](https://baymard.com/blog/mobile-forms-avoid-inline-labels) · [Baymard, validação](https://baymard.com/blog/inline-form-validation) · [Quo, qualificação](https://www.quo.com/blog/inbound-lead-qualification/) · [WPForms, checklist](https://wpforms.com/lead-qualification-checklist/) · [EDPB, guia RGPD para PME](https://www.edpb.europa.eu/sme-data-protection-guide/respect-individuals-rights_pt) · [Lei 58/2019](https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982) · [Iubenda, Lei Europeia da Acessibilidade](https://www.iubenda.com/pt/help/179096-eaa-compliance) · Guia de marca, preço, venda e Google (documento do Vicente, 10 dez)
