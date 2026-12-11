# Formulário de contacto progressivo: contrato partilhado

## Pedido (POST /api/contacto, `content-type: application/json`)
```json
{
  "negocio": "restauracao | comercio | servicos | outro",
  "areas": ["presenca", "comunicacao", "reservas", "organizacao", "processos"] ou ["nao-sei"] (exclusivo), 1-5 itens,
  "zona": "amarante | porto | vila-real | outro",
  "prazo": "ja | proximos-meses | a-explorar",
  "nome": "string 1-80",
  "nomeNegocio": "string 0-80, opcional",
  "meio": "email | telefone",
  "contacto": "email válido se meio=email; 9-15 dígitos (aceita +, espaços) se meio=telefone",
  "origem": "recomendacao | parceiro | google | redes | outro | nao-dizer, opcional (vazio é válido)",
  "mensagem": "string 0-2000, opcional",
  "website": "honeypot, tem de vir vazio",
  "t": "número: ms desde que o formulário abriu (mínimo 3000)"
}
```
Resposta: `200 {"ok":true}` só depois de a Resend confirmar o email interno. Se `meio=email` (e o endereço não é @pongu.pt, no máximo 1 por endereço por hora), a API envia também uma confirmação ao requerente; a sua falha não altera a resposta. Erro: `4xx/5xx {"ok":false,"erro":"validacao|envio|origem|metodo|limite","campo?":"nome"}`.

O assunto do email interno é `[Quente|Morno|Fora] Negócio · Zona · Prazo · Primeiro nome` (função `classificar` em `functions/api/contacto.ts`).

## Listas e rótulos (PT-PT; fonte única: `src/data/contacto.ts`)
- negocio: Restauração · Comércio · Serviços · Outro
- areas: presenca=Presença online e website · comunicacao=Comunicação com clientes · reservas=Reservas e encomendas · organizacao=Organização do negócio · processos=Processos e automação · nao-sei=Ainda não sei. Preciso de ajuda a identificar.
- zona: Amarante · Porto · Vila Real · Outro
- prazo: Já · Nos próximos meses · Só a explorar
- origem: Recomendação · Parceiro · Google · Redes sociais · Outro · Prefiro não dizer

## Pré-preenchimento
`?negocio=`, `?area=`, `?origem=` com uma chave exata das listas acima (`lerLink`). Qualquer outro valor é ignorado. `?negocio=` válido salta o passo 1.

## DOM (src/pages/contacto.astro)
- `form#contacto` com `novalidate`, `data-email`, `data-wa`, `data-wa-texto`.
- Passos: `section[data-passo="negocio|areas|zona|prazo|nome|contacto|extra|resumo"]` (mais `feito`); o visível tem `data-ativo`. `contacto` junta o meio (cartões) e o campo email/telefone; `extra` junta origem e mensagem.
- Campos: `input[type=radio][name=negocio|zona|prazo|meio|origem]`, `input[type=checkbox][name=areas]`, `input[name=nome|nomeNegocio|email|telefone]`, `textarea[name=mensagem]`, honeypot `input[name=website]`.
- Botões: `[data-avancar]`, `[data-voltar]`, `[data-editar="<passo>"]` no resumo, `button#enviar`.
- Contador: `[data-n]` no título do passo ativo ("Pergunta X de N"). Progresso: `#progresso` (`role=progressbar`).
- Mensagens: `#estado` (`role=status`); erros por campo em `[data-erro="<campo>"]`.
- Sucesso: `section[data-passo="feito"]` com «Pedido recebido.» e um só passo seguinte.
- sessionStorage: chave `pongu:contacto:v1`, 2 h, apagada ao enviar.
