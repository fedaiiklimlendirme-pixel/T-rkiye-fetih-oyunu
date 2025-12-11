/*
  # Fetih Süresi Takip Sistemi

  1. Değişiklikler
    - `conquests` tablosuna `conquered_at` timestamp kolonu ekle
    - Mevcut kayıtlara şu anki zamanı ata
    - Fetih süresini hesaplayan fonksiyon ekle

  2. Yeni Özellikler
    - Her fethin ne zaman yapıldığı kaydedilecek
    - Toplam fetih süresi hesaplanabilecek
    - En uzun süre tutan bölgeler belirlenebilecek
*/

-- conquests tablosuna conquered_at kolonu ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquests' AND column_name = 'conquered_at'
  ) THEN
    ALTER TABLE conquests ADD COLUMN conquered_at timestamptz DEFAULT now();
    UPDATE conquests SET conquered_at = created_at WHERE conquered_at IS NULL;
  END IF;
END $$;

-- district_colors tablosuna colored_at kolonu ekle (ilçeler için)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'district_colors' AND column_name = 'colored_at'
  ) THEN
    ALTER TABLE district_colors ADD COLUMN colored_at timestamptz DEFAULT now();
    UPDATE district_colors SET colored_at = created_at WHERE colored_at IS NULL;
  END IF;
END $$;

-- Fetihçilerin rütbe ve istatistiklerini hesaplayan fonksiyon
CREATE OR REPLACE FUNCTION get_conqueror_rankings()
RETURNS TABLE (
  conqueror_id uuid,
  conqueror_name text,
  color_pattern text,
  color_name text,
  pattern_id integer,
  protection_tokens integer,
  alliance_id uuid,
  imprisoned boolean,
  total_provinces integer,
  total_regions integer,
  total_districts integer,
  total_duration_days numeric,
  title text,
  rank_order integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id as conqueror_id,
    c.name as conqueror_name,
    c.color_pattern,
    c.color_name,
    c.pattern_id,
    c.protection_tokens,
    c.alliance_id,
    c.imprisoned,
    COUNT(DISTINCT CASE WHEN co.type = 'il' THEN co.location_name END)::integer as total_provinces,
    COUNT(DISTINCT CASE WHEN co.type = 'bölge' THEN co.location_name END)::integer as total_regions,
    COUNT(DISTINCT dc.id)::integer as total_districts,
    (
      COALESCE(SUM(EXTRACT(EPOCH FROM (now() - co.conquered_at)) / 86400), 0) +
      COALESCE(SUM(EXTRACT(EPOCH FROM (now() - dc.colored_at)) / 86400), 0)
    )::numeric as total_duration_days,
    CASE
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') >= 81 AND 
           COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 7 THEN 'İmparator'
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 2 THEN 'Hükümdar'
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 1 THEN 'Bölge Hanı'
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') > 1 THEN 'Devlet Hakanı'
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') >= 1 THEN 'Fedai'
      ELSE 'Aday'
    END as title,
    CASE
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') >= 81 AND 
           COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 7 THEN 1
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 2 THEN 2
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'bölge') >= 1 THEN 3
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') > 1 THEN 4
      WHEN COUNT(DISTINCT co.location_name) FILTER (WHERE co.type = 'il') >= 1 THEN 5
      ELSE 6
    END as rank_order
  FROM 
    conquerors c
    LEFT JOIN conquests co ON c.id = co.conqueror_id
    LEFT JOIN district_colors dc ON c.id = dc.conqueror_id
  GROUP BY 
    c.id, c.name, c.color_pattern, c.color_name, c.pattern_id, 
    c.protection_tokens, c.alliance_id, c.imprisoned
  ORDER BY 
    rank_order ASC,
    total_duration_days DESC,
    total_provinces DESC,
    total_regions DESC,
    total_districts DESC;
END;
$$ LANGUAGE plpgsql;

-- RLS politikası ekle
CREATE POLICY "Herkes ranking fonksiyonunu çalıştırabilir"
  ON conquerors FOR SELECT
  TO public
  USING (true);