-- Próximo passo de cada lead (regras em src/lib/passos.ts). Aplicar com wrangler d1 execute (não aplicado).
-- Linhas antigas ficam com passo vazio: o CRM calcula o sugerido ao ler.
ALTER TABLE leads ADD COLUMN passo TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN passo_em TEXT; -- AAAA-MM-DD (Europe/Lisbon); NULL = sem data
