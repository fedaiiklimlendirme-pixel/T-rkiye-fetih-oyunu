/*
  # Kişi Atama Sistemi

  1. Yeni Tablolar
    - `person_assignments`
      - `id` (uuid, primary key)
      - `name` (text) - Kişinin adı
      - `jeton` (integer) - Bölge koruması jetonu
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Değişiklikler
    - `district_colors` tablosuna `person_id` eklenir
    - `color_history` tablosuna `person_id` eklenir
  
  3. Güvenlik
    - RLS aktif
    - Herkes okuyabilir, herkes yazabilir (public uygulama)
*/

-- Kişiler tablosu oluştur
CREATE TABLE IF NOT EXISTS person_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  jeton integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- RLS aktif et
ALTER TABLE person_assignments ENABLE ROW LEVEL SECURITY;

-- Herkes okuyabilir
CREATE POLICY "Anyone can read person assignments"
  ON person_assignments
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Herkes ekleyebilir
CREATE POLICY "Anyone can insert person assignments"
  ON person_assignments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Herkes güncelleyebilir
CREATE POLICY "Anyone can update person assignments"
  ON person_assignments
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Herkes silebilir
CREATE POLICY "Anyone can delete person assignments"
  ON person_assignments
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- district_colors tablosuna person_id ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'district_colors' AND column_name = 'person_id'
  ) THEN
    ALTER TABLE district_colors ADD COLUMN person_id uuid REFERENCES person_assignments(id) ON DELETE CASCADE;
  END IF;
END $$;

-- color_history tablosuna person_id ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'color_history' AND column_name = 'person_id'
  ) THEN
    ALTER TABLE color_history ADD COLUMN person_id uuid REFERENCES person_assignments(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Updated_at trigger fonksiyonu
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger oluştur
DROP TRIGGER IF EXISTS update_person_assignments_updated_at ON person_assignments;
CREATE TRIGGER update_person_assignments_updated_at
  BEFORE UPDATE ON person_assignments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
