-- Campanha do link (?origem=folheto, ?campanha=...). Aplicar antes de publicar o código; sem ela o lead grava-se na mesma, sem campanha.
ALTER TABLE leads ADD COLUMN campanha TEXT NOT NULL DEFAULT '';
