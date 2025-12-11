/*
  # Fetihçilere Koruma Jetonu Ekle

  1. Değişiklikler
    - `conquerors` tablosuna `protection_tokens` kolonu ekle
    - Varsayılan değer 0
    - NULL kabul etme
  
  2. Notlar
    - Koruma jetonu sayısal bir değer olarak saklanır
    - Her fetihçi için kaydedilebilir
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'protection_tokens'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN protection_tokens integer DEFAULT 0 NOT NULL;
  END IF;
END $$;
