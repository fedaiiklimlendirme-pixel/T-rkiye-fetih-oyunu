/*
  # Fetihçi Sistemine Geçiş
  
  1. Değişiklikler
    - `persons` tablosunu `conquerors` (fetihçiler) olarak yeniden adlandır
    - `province_assignments` tablosunu `conquests` (fetihler) olarak yeniden adlandır
    - `conquests` tablosuna `type` kolonu ekle (il, ilçe, bölge)
    - `conquests` tablosuna `location_name` kolonu ekle
    
  2. Yeni Yapı
    - `conquerors` tablosu fetihçileri tutar
    - `conquests` tablosu fetih kayıtlarını tutar (il, ilçe veya bölge)
    - Her fetih bir fetihçiye ait
    
  3. Güvenlik
    - Mevcut RLS politikaları korunur
    - Yeni tablolar için de aynı politikalar uygulanır
*/

-- Eski tabloları yeniden adlandır
ALTER TABLE IF EXISTS persons RENAME TO conquerors;
ALTER TABLE IF EXISTS province_assignments RENAME TO conquests;

-- conquests tablosunu güncelle
DO $$
BEGIN
  -- conqueror_id kolonu ekle
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquests' AND column_name = 'conqueror_id'
  ) THEN
    ALTER TABLE conquests ADD COLUMN conqueror_id uuid;
    UPDATE conquests SET conqueror_id = person_id WHERE person_id IS NOT NULL;
    ALTER TABLE conquests DROP COLUMN IF EXISTS person_id;
    ALTER TABLE conquests ALTER COLUMN conqueror_id SET NOT NULL;
    ALTER TABLE conquests DROP CONSTRAINT IF EXISTS province_assignments_person_id_fkey;
    ALTER TABLE conquests ADD CONSTRAINT conquests_conqueror_id_fkey 
      FOREIGN KEY (conqueror_id) REFERENCES conquerors(id) ON DELETE CASCADE;
  END IF;

  -- type kolonu ekle (il, ilçe, bölge)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquests' AND column_name = 'type'
  ) THEN
    ALTER TABLE conquests ADD COLUMN type text DEFAULT 'il';
    UPDATE conquests SET type = 'il' WHERE type IS NULL;
    ALTER TABLE conquests ALTER COLUMN type SET NOT NULL;
  END IF;

  -- location_name kolonu ekle
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquests' AND column_name = 'location_name'
  ) THEN
    ALTER TABLE conquests ADD COLUMN location_name text;
    UPDATE conquests SET location_name = province_name WHERE province_name IS NOT NULL;
    ALTER TABLE conquests ALTER COLUMN location_name SET NOT NULL;
  END IF;

  -- Eski province_name kolonunu kaldır
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquests' AND column_name = 'province_name'
  ) THEN
    ALTER TABLE conquests DROP COLUMN province_name;
  END IF;

  -- Unique constraint'i güncelle
  ALTER TABLE conquests DROP CONSTRAINT IF EXISTS province_assignments_province_name_key;
  
END $$;

-- Yeni unique constraint ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'conquests_location_name_key'
  ) THEN
    ALTER TABLE conquests ADD CONSTRAINT conquests_location_name_key UNIQUE(location_name);
  END IF;
END $$;

-- RLS politikalarını güncelle
DROP POLICY IF EXISTS "Anyone can view persons" ON conquerors;
DROP POLICY IF EXISTS "Anyone can insert persons" ON conquerors;
DROP POLICY IF EXISTS "Anyone can update persons" ON conquerors;
DROP POLICY IF EXISTS "Anyone can delete persons" ON conquerors;

DROP POLICY IF EXISTS "Anyone can view province assignments" ON conquests;
DROP POLICY IF EXISTS "Anyone can insert province assignments" ON conquests;
DROP POLICY IF EXISTS "Anyone can update province assignments" ON conquests;
DROP POLICY IF EXISTS "Anyone can delete province assignments" ON conquests;

CREATE POLICY "Herkes fetihçileri görüntüleyebilir"
  ON conquerors FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Herkes fetihçi ekleyebilir"
  ON conquerors FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Herkes fetihçi güncelleyebilir"
  ON conquerors FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Herkes fetihçi silebilir"
  ON conquerors FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Herkes fetihleri görüntüleyebilir"
  ON conquests FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Herkes fetih ekleyebilir"
  ON conquests FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Herkes fetih güncelleyebilir"
  ON conquests FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Herkes fetih silebilir"
  ON conquests FOR DELETE
  TO public
  USING (true);
