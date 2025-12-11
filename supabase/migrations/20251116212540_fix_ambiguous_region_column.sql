/*
  # Belirsiz Kolon Hatası Düzeltmesi

  1. Değişiklikler
    - region_ownership CTE'sinde belirsiz kolon referansını düzelt
*/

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
    SELECT 
      p.name as province_name,
      p.region as province_region,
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
    SELECT DISTINCT
      po.conqueror_id,
      po.province_name,
      po.province_region
    FROM province_ownership po
    WHERE po.conquered_districts = po.total_districts
  ),
  region_ownership AS (
    SELECT
      p.region as region_name,
      COUNT(DISTINCT p.name) as total_provinces_in_region,
      fpc.conqueror_id,
      COUNT(DISTINCT fpc.province_name) as conquered_provinces_in_region
    FROM provinces p
    LEFT JOIN full_province_conquests fpc ON p.name = fpc.province_name AND p.region = fpc.province_region
    GROUP BY p.region, fpc.conqueror_id
    HAVING fpc.conqueror_id IS NOT NULL
  ),
  full_region_conquests AS (
    SELECT DISTINCT
      ro.conqueror_id,
      ro.region_name
    FROM region_ownership ro
    WHERE ro.conquered_provinces_in_region = ro.total_provinces_in_region
  ),
  district_durations AS (
    SELECT
      dc.person_id as conqueror_id,
      SUM(EXTRACT(EPOCH FROM (now() - dc.colored_at)) / 86400) as district_duration,
      COUNT(DISTINCT dc.district_name) as district_count
    FROM district_colors dc
    GROUP BY dc.person_id
  ),
  historical_durations AS (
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
    COALESCE(COUNT(DISTINCT frc.region_name), 0)::integer as total_regions,
    COALESCE(dd.district_count, 0)::integer as total_districts,
    (
      COALESCE(dd.district_duration, 0) +
      COALESCE(hd.historical_duration, 0)
    )::numeric as total_duration_days,
    CASE
      WHEN COUNT(DISTINCT frc.region_name) >= 7 THEN 'İmparator'
      WHEN COUNT(DISTINCT frc.region_name) >= 2 THEN 'Hükümdar'
      WHEN COUNT(DISTINCT frc.region_name) >= 1 THEN 'Bölge Hanı'
      WHEN COUNT(DISTINCT fpc.province_name) >= 2 THEN 'Devlet Hakanı'
      WHEN COUNT(DISTINCT fpc.province_name) >= 1 THEN 'Fedai'
      ELSE 'Aday'
    END as title,
    CASE
      WHEN COUNT(DISTINCT frc.region_name) >= 7 THEN 1
      WHEN COUNT(DISTINCT frc.region_name) >= 2 THEN 2
      WHEN COUNT(DISTINCT frc.region_name) >= 1 THEN 3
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