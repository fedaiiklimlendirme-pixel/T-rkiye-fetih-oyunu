/*
  # Tekrar eden ilçe isimlerini güncelle

  1. Değişiklikler
    - Aynı isme sahip ilçelerin başına şehir adını ekle
    - "Merkez" ilçelerinin tümünü "[Şehir] Merkez" olarak güncelle
    - Diğer tekrar eden ilçe isimlerini de "[Şehir] İlçe" formatına çevir

  2. Önemli Notlar
    - Bu işlem districts tablosundaki name sütununu günceller
    - Tüm tekrar eden ilçe isimleri çakışmayı önlemek için şehir adıyla birleştirilir
*/

-- Merkez ilçelerini güncelle (51 adet)
UPDATE districts d
SET name = p.name || ' Merkez'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Merkez';

-- Yenişehir ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Yenişehir'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Yenişehir';

-- Yeşilyurt ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Yeşilyurt'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Yeşilyurt';

-- Aksu ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Aksu'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Aksu';

-- Altınyayla ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Altınyayla'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Altınyayla';

-- Aydıncık ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Aydıncık'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Aydıncık';

-- Ayvacık ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Ayvacık'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Ayvacık';

-- Bayat ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Bayat'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Bayat';

-- Bozkurt ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Bozkurt'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Bozkurt';

-- Edremit ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Edremit'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Edremit';

-- Ereğli ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Ereğli'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Ereğli';

-- Gölbaşı ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Gölbaşı'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Gölbaşı';

-- Gönen ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Gönen'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Gönen';

-- Kale ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Kale'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Kale';

-- Kemer ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Kemer'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Kemer';

-- Köprübaşı ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Köprübaşı'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Köprübaşı';

-- Ortaköy ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Ortaköy'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Ortaköy';

-- Ovacık ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Ovacık'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Ovacık';

-- Pazar ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Pazar'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Pazar';

-- Pınarbaşı ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Pınarbaşı'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Pınarbaşı';

-- Saray ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Saray'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Saray';

-- Ulubey ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Ulubey'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Ulubey';

-- Yenice ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Yenice'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Yenice';

-- Yenipazar ilçelerini güncelle
UPDATE districts d
SET name = p.name || ' Yenipazar'
FROM provinces p
WHERE d.province_id = p.id 
AND d.name = 'Yenipazar';
