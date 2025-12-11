/*
  # Fetih Geçmişi ve İl Mantığı

  1. Yeni Tablolar
    - `conquest_history` - Fetih süre geçmişini saklayan tablo
      - Her fetih değişiminde önceki süre kaydedilir

  2. Değişiklikler
    - İl fethini ilçe sahipliğine göre hesaplayan fonksiyon
    - Bir ildeki tüm ilçeler aynı kişiye aitse, o il fethedilmiş sayılır
    - Süre takibi: Fetih el değiştirdiğinde önceki süre dondurulup kaydedilir

  3. Güvenlik
    - RLS politikaları eklendi
*/

-- Fetih geçmişi tablosu
CREATE TABLE IF NOT EXISTS conquest_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conqueror_id uuid REFERENCES conquerors(id) ON DELETE CASCADE,
  location_name text NOT NULL,
  location_type text NOT NULL,
  started_at timestamptz NOT NULL,
  ended_at timestamptz NOT NULL,
  duration_days numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- RLS etkinleştir
ALTER TABLE conquest_history ENABLE ROW LEVEL SECURITY;

-- RLS politikaları
CREATE POLICY "Herkes fetih geçmişini görebilir"
  ON conquest_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Sistem fetih geçmişi ekleyebilir"
  ON conquest_history FOR INSERT
  TO public
  WITH CHECK (true);

-- İndeksler
CREATE INDEX IF NOT EXISTS idx_conquest_history_conqueror ON conquest_history(conqueror_id);
CREATE INDEX IF NOT EXISTS idx_conquest_history_location ON conquest_history(location_name, location_type);

-- Güncellenmiş sıralama fonksiyonu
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
  WITH province_ownership AS (
    -- Her il için toplam ilçe sayısı ve fethedilen ilçe sayısını hesapla
    SELECT 
      p.name as province_name,
      p.region,
      COUNT(DISTINCT d.id) as total_districts,
      dc.person_id as conqueror_id,
      COUNT(DISTINCT CASE WHEN dc.person_id IS NOT NULL THEN d.id END) as conquered_districts
    FROM provinces p
    LEFT JOIN districts d ON p.id = d.province_id
    LEFT JOIN district_colors dc ON d.name = dc.district_name
    GROUP BY p.name, p.region, dc.person_id
    HAVING dc.person_id IS NOT NULL
  ),
  full_province_conquests AS (
    -- Bir ildeki TÜM ilçeleri alan fetihçileri bul
    SELECT DISTINCT
      po.conqueror_id,
      po.province_name,
      po.region
    FROM province_ownership po
    WHERE po.conquered_districts = po.total_districts
  ),
  region_ownership AS (
    -- Her bölgedeki il sayısı ve fethedilen il sayısını hesapla
    SELECT
      region,
      COUNT(DISTINCT p.name) as total_provinces_in_region,
      fpc.conqueror_id,
      COUNT(DISTINCT fpc.province_name) as conquered_provinces_in_region
    FROM provinces p
    LEFT JOIN full_province_conquests fpc ON p.name = fpc.province_name AND p.region = fpc.region
    GROUP BY p.region, fpc.conqueror_id
    HAVING fpc.conqueror_id IS NOT NULL
  ),
  full_region_conquests AS (
    -- Bir bölgedeki TÜM illeri alan fetihçileri bul
    SELECT DISTINCT
      ro.conqueror_id,
      ro.region
    FROM region_ownership ro
    WHERE ro.conquered_provinces_in_region = ro.total_provinces_in_region
  ),
  district_durations AS (
    -- İlçe sahipliği süreleri
    SELECT
      dc.person_id as conqueror_id,
      SUM(EXTRACT(EPOCH FROM (now() - dc.colored_at)) / 86400) as district_duration,
      COUNT(DISTINCT dc.district_name) as district_count
    FROM district_colors dc
    GROUP BY dc.person_id
  ),
  historical_durations AS (
    -- Geçmiş fetih süreleri
    SELECT
      ch.conqueror_id,
      SUM(ch.duration_days) as historical_duration
    FROM conquest_history ch
    GROUP BY ch.conqueror_id
  )
  SELECT 
    c.id as conqueror_id,
    c.name as conqueror_name,
    c.color_pattern,
    c.color_name,
    c.pattern_id,
    c.protection_tokens,
    c.alliance_id,
    c.imprisoned,
    COALESCE(COUNT(DISTINCT fpc.province_name), 0)::integer as total_provinces,
    COALESCE(COUNT(DISTINCT frc.region), 0)::integer as total_regions,
    COALESCE(dd.district_count, 0)::integer as total_districts,
    (
      COALESCE(dd.district_duration, 0) +
      COALESCE(hd.historical_duration, 0)
    )::numeric as total_duration_days,
    CASE
      WHEN COUNT(DISTINCT frc.region) >= 7 THEN 'İmparator'
      WHEN COUNT(DISTINCT frc.region) >= 2 THEN 'Hükümdar'
      WHEN COUNT(DISTINCT frc.region) >= 1 THEN 'Bölge Hanı'
      WHEN COUNT(DISTINCT fpc.province_name) >= 2 THEN 'Devlet Hakanı'
      WHEN COUNT(DISTINCT fpc.province_name) >= 1 THEN 'Fedai'
      ELSE 'Aday'
    END as title,
    CASE
      WHEN COUNT(DISTINCT frc.region) >= 7 THEN 1
      WHEN COUNT(DISTINCT frc.region) >= 2 THEN 2
      WHEN COUNT(DISTINCT frc.region) >= 1 THEN 3
      WHEN COUNT(DISTINCT fpc.province_name) >= 2 THEN 4
      WHEN COUNT(DISTINCT fpc.province_name) >= 1 THEN 5
      ELSE 6
    END as rank_order
  FROM 
    conquerors c
    LEFT JOIN full_province_conquests fpc ON c.id = fpc.conqueror_id
    LEFT JOIN full_region_conquests frc ON c.id = frc.conqueror_id
    LEFT JOIN district_durations dd ON c.id = dd.conqueror_id
    LEFT JOIN historical_durations hd ON c.id = hd.conqueror_id
  GROUP BY 
    c.id, c.name, c.color_pattern, c.color_name, c.pattern_id, 
    c.protection_tokens, c.alliance_id, c.imprisoned,
    dd.district_count, dd.district_duration, hd.historical_duration
  ORDER BY 
    rank_order ASC,
    total_duration_days DESC,
    total_provinces DESC,
    total_regions DESC,
    total_districts DESC;
END;
$$ LANGUAGE plpgsql;