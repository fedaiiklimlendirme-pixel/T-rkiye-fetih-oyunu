/*
  # Kişi ve İlçe Sayısı Fonksiyonu

  1. Yeni Fonksiyon
    - `get_persons_with_district_count()` - Kişileri ilçe sayılarıyla birlikte getirir
    - Tek sorguda JOIN ile optimize edilmiş
    - Frontend'de birden fazla sorgu yapmaya gerek kalmaz

  2. Dönüş Değeri
    - id, name, jeton, district_count, created_at
*/

CREATE OR REPLACE FUNCTION get_persons_with_district_count()
RETURNS TABLE (
  id uuid,
  name text,
  jeton integer,
  district_count bigint,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.jeton,
    COUNT(dc.id) as district_count,
    p.created_at
  FROM person_assignments p
  LEFT JOIN district_colors dc ON dc.person_id = p.id
  GROUP BY p.id, p.name, p.jeton, p.created_at
  ORDER BY p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
