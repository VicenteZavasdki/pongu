-- CRM (src/components/crm/): notas e histórico de estados por lead. Aplicar com wrangler d1 execute (não aplicado).
CREATE TABLE IF NOT EXISTS notas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL REFERENCES leads (id),
  criado TEXT NOT NULL,       -- ISO 8601
  texto TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS notas_lead ON notas (lead_id);
CREATE TABLE IF NOT EXISTS historico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL REFERENCES leads (id),
  criado TEXT NOT NULL,       -- ISO 8601
  de TEXT NOT NULL,           -- estado anterior
  para TEXT NOT NULL          -- estado novo
);
CREATE INDEX IF NOT EXISTS historico_lead ON historico (lead_id);
