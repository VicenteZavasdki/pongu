-- Leads do formulário de contacto (functions/api/contacto.ts) e CRM (functions/crm/index.ts).
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  criado TEXT NOT NULL,       -- ISO 8601
  negocio TEXT NOT NULL,      -- nome do negócio ou, se faltar, o nome da pessoa
  tipo TEXT NOT NULL,
  areas TEXT NOT NULL,
  zona TEXT NOT NULL,
  prazo TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT '',
  prioridade TEXT NOT NULL,   -- Quente | Morno | Fora
  nome TEXT NOT NULL,
  meio TEXT NOT NULL,
  contacto TEXT NOT NULL,
  mensagem TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'novo', -- novo | conversa | proposta | cliente | perdido
  atualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS leads_estado ON leads (estado);
