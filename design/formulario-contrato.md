# Formulário de contacto progressivo — contrato partilhado

## Pedido (POST /api/contacto, `content-type: application/json`)
```json
{
  "nome": "string 1-80",
  "negocio": "restauracao | comercio | servicos | outro",
  "areas": ["presenca", "comunicacao", "reservas", "organizacao", "processos"] ou ["nao-sei"] (exclusivo), 1-5 itens,
  "meio": "email | telefone",
  "contacto": "email válido se meio=email; 9-15 dígitos (aceita +, espaços) se meio=telefone",
  "mensagem": "string 0-2000, opcional",
  "website": "honeypot, tem de vir vazio",
  "t": "número: ms desde que o formulário abriu (mínimo 3000)"
}
```
Resposta: `200 {"ok":true}` só depois de a Resend confirmar. Erro: `4xx/5xx {"ok":false,"erro":"validacao|envio|origem|metodo","campo?":"nome"}`.

## Rótulos (PT-PT)
- negocio: Restauração (Restaurantes, cafés, bares e similares) · Comércio (Lojas e retalho) · Serviços (Empresas e profissionais) · Outro (Outras atividades)
- areas: presenca=Presença online e website · comunicacao=Comunicação com clientes · reservas=Reservas e encomendas · organizacao=Organização do negócio · processos=Processos e automação · nao-sei=Ainda não sei. Preciso de ajuda a identificar.

## DOM (src/pages/contacto.astro)
- `form#contacto` com `novalidate`, `data-email="ola@pongu.pt"`.
- Passos: `section[data-passo="nome|negocio|areas|meio|contacto|mensagem|resumo"]`; o visível tem `data-ativo`.
- Campos: `input[name=nome]`, `input[type=radio][name=negocio]`, `input[type=checkbox][name=areas]`, `input[type=radio][name=meio]`, `input[name=email]`, `input[name=telefone]`, `textarea[name=mensagem]`, honeypot `input[name=website]`.
- Botões: `[data-avancar]`, `[data-voltar]`, `[data-editar="<passo>"]` no resumo, `button#enviar` (texto «Enviar pedido à PONGU»).
- Progresso: `#progresso` (`role=progressbar`, aria-valuenow).
- Mensagens: `#estado` (`role=status`/`aria-live=polite`); erros por campo em `[data-erro="<campo>"]`.
- Sucesso: `section[data-passo="feito"]` com «Pedido recebido.».
