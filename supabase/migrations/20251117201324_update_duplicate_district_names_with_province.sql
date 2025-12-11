/*
  # İlçe İsimlerini Benzersiz Hale Getir
  
  1. Değişiklikler
    - Aynı isimli ilçelere il adı eklenerek benzersiz hale getirilir
    - Örnek: "Altınyayla" -> "Altınyayla (Burdur)", "Altınyayla (Sivas)"
    - Duplicate ilçe isimleri:
      * Altınyayla (Burdur, Sivas)
      * Aydıncık (Mersin, Yozgat)
      * Ayvacık (Çanakkale, Samsun)
      * Bayat (Afyonkarahisar, Çorum)
      * Bozkurt (Denizli, Kastamonu)
      * Edremit (Balıkesir, Van)
      * Ereğli (Konya, Zonguldak)
      * Gölbaşı (Adıyaman, Ankara)
      * Gönen (Balıkesir, Isparta)
      * Kemalpaşa (Artvin, İzmir)
      * Kemer (Antalya, Burdur)
      * Köprübaşı (Manisa, Trabzon)
      * Ovacık (Karabük, Tunceli)
      * Pazar (Rize, Tokat)
      * Pınarbaşı (Kastamonu, Kayseri)
      * Saray (Tekirdağ, Van)
      * Ulubey (Ordu, Uşak)
      * Yenice (Çanakkale, Karabük)
      * Yenipazar (Aydın, Bilecik)
      * Yenişehir (Bursa, Diyarbakır, Mersin)
      * Yeşilyurt (Malatya, Tokat)
  
  2. Güvenlik
    - İlişkili tablolarda (district_colors, color_history, conquests) isim güncellemeleri yapılır
*/

-- Altınyayla - Burdur (id=15)
UPDATE districts 
SET name = 'Altınyayla (Burdur)'
WHERE name = 'Altınyayla' AND province_id = 15;

UPDATE district_colors 
SET district_name = 'Altınyayla (Burdur)'
WHERE district_name = 'Altınyayla';

UPDATE color_history 
SET district_name = 'Altınyayla (Burdur)'
WHERE district_name = 'Altınyayla';

UPDATE conquests 
SET location_name = 'Altınyayla (Burdur)'
WHERE location_name = 'Altınyayla' AND type = 'ilçe';

-- Altınyayla - Sivas (id=58)
UPDATE districts 
SET name = 'Altınyayla (Sivas)'
WHERE name = 'Altınyayla' AND province_id = 58;

-- Aydıncık - Mersin (id=33)
UPDATE districts 
SET name = 'Aydıncık (Mersin)'
WHERE name = 'Aydıncık' AND province_id = 33;

UPDATE district_colors 
SET district_name = 'Aydıncık (Mersin)'
WHERE district_name = 'Aydıncık';

UPDATE color_history 
SET district_name = 'Aydıncık (Mersin)'
WHERE district_name = 'Aydıncık';

UPDATE conquests 
SET location_name = 'Aydıncık (Mersin)'
WHERE location_name = 'Aydıncık' AND type = 'ilçe';

-- Aydıncık - Yozgat (id=66)
UPDATE districts 
SET name = 'Aydıncık (Yozgat)'
WHERE name = 'Aydıncık' AND province_id = 66;

-- Ayvacık - Çanakkale (id=17)
UPDATE districts 
SET name = 'Ayvacık (Çanakkale)'
WHERE name = 'Ayvacık' AND province_id = 17;

UPDATE district_colors 
SET district_name = 'Ayvacık (Çanakkale)'
WHERE district_name = 'Ayvacık';

UPDATE color_history 
SET district_name = 'Ayvacık (Çanakkale)'
WHERE district_name = 'Ayvacık';

UPDATE conquests 
SET location_name = 'Ayvacık (Çanakkale)'
WHERE location_name = 'Ayvacık' AND type = 'ilçe';

-- Ayvacık - Samsun (id=55)
UPDATE districts 
SET name = 'Ayvacık (Samsun)'
WHERE name = 'Ayvacık' AND province_id = 55;

-- Bayat - Afyonkarahisar (id=3)
UPDATE districts 
SET name = 'Bayat (Afyonkarahisar)'
WHERE name = 'Bayat' AND province_id = 3;

UPDATE district_colors 
SET district_name = 'Bayat (Afyonkarahisar)'
WHERE district_name = 'Bayat';

UPDATE color_history 
SET district_name = 'Bayat (Afyonkarahisar)'
WHERE district_name = 'Bayat';

UPDATE conquests 
SET location_name = 'Bayat (Afyonkarahisar)'
WHERE location_name = 'Bayat' AND type = 'ilçe';

-- Bayat - Çorum (id=19)
UPDATE districts 
SET name = 'Bayat (Çorum)'
WHERE name = 'Bayat' AND province_id = 19;

-- Bozkurt - Denizli (id=20)
UPDATE districts 
SET name = 'Bozkurt (Denizli)'
WHERE name = 'Bozkurt' AND province_id = 20;

UPDATE district_colors 
SET district_name = 'Bozkurt (Denizli)'
WHERE district_name = 'Bozkurt';

UPDATE color_history 
SET district_name = 'Bozkurt (Denizli)'
WHERE district_name = 'Bozkurt';

UPDATE conquests 
SET location_name = 'Bozkurt (Denizli)'
WHERE location_name = 'Bozkurt' AND type = 'ilçe';

-- Bozkurt - Kastamonu (id=37)
UPDATE districts 
SET name = 'Bozkurt (Kastamonu)'
WHERE name = 'Bozkurt' AND province_id = 37;

-- Edremit - Balıkesir (id=10)
UPDATE districts 
SET name = 'Edremit (Balıkesir)'
WHERE name = 'Edremit' AND province_id = 10;

UPDATE district_colors 
SET district_name = 'Edremit (Balıkesir)'
WHERE district_name = 'Edremit';

UPDATE color_history 
SET district_name = 'Edremit (Balıkesir)'
WHERE district_name = 'Edremit';

UPDATE conquests 
SET location_name = 'Edremit (Balıkesir)'
WHERE location_name = 'Edremit' AND type = 'ilçe';

-- Edremit - Van (id=65)
UPDATE districts 
SET name = 'Edremit (Van)'
WHERE name = 'Edremit' AND province_id = 65;

-- Ereğli - Konya (id=42)
UPDATE districts 
SET name = 'Ereğli (Konya)'
WHERE name = 'Ereğli' AND province_id = 42;

UPDATE district_colors 
SET district_name = 'Ereğli (Konya)'
WHERE district_name = 'Ereğli';

UPDATE color_history 
SET district_name = 'Ereğli (Konya)'
WHERE district_name = 'Ereğli';

UPDATE conquests 
SET location_name = 'Ereğli (Konya)'
WHERE location_name = 'Ereğli' AND type = 'ilçe';

-- Ereğli - Zonguldak (id=67)
UPDATE districts 
SET name = 'Ereğli (Zonguldak)'
WHERE name = 'Ereğli' AND province_id = 67;

-- Gölbaşı - Adıyaman (id=2)
UPDATE districts 
SET name = 'Gölbaşı (Adıyaman)'
WHERE name = 'Gölbaşı' AND province_id = 2;

UPDATE district_colors 
SET district_name = 'Gölbaşı (Adıyaman)'
WHERE district_name = 'Gölbaşı';

UPDATE color_history 
SET district_name = 'Gölbaşı (Adıyaman)'
WHERE district_name = 'Gölbaşı';

UPDATE conquests 
SET location_name = 'Gölbaşı (Adıyaman)'
WHERE location_name = 'Gölbaşı' AND type = 'ilçe';

-- Gölbaşı - Ankara (id=6)
UPDATE districts 
SET name = 'Gölbaşı (Ankara)'
WHERE name = 'Gölbaşı' AND province_id = 6;

-- Gönen - Balıkesir (id=10)
UPDATE districts 
SET name = 'Gönen (Balıkesir)'
WHERE name = 'Gönen' AND province_id = 10;

UPDATE district_colors 
SET district_name = 'Gönen (Balıkesir)'
WHERE district_name = 'Gönen';

UPDATE color_history 
SET district_name = 'Gönen (Balıkesir)'
WHERE district_name = 'Gönen';

UPDATE conquests 
SET location_name = 'Gönen (Balıkesir)'
WHERE location_name = 'Gönen' AND type = 'ilçe';

-- Gönen - Isparta (id=32)
UPDATE districts 
SET name = 'Gönen (Isparta)'
WHERE name = 'Gönen' AND province_id = 32;

-- Kemalpaşa - Artvin (id=8)
UPDATE districts 
SET name = 'Kemalpaşa (Artvin)'
WHERE name = 'Kemalpaşa' AND province_id = 8;

UPDATE district_colors 
SET district_name = 'Kemalpaşa (Artvin)'
WHERE district_name = 'Kemalpaşa';

UPDATE color_history 
SET district_name = 'Kemalpaşa (Artvin)'
WHERE district_name = 'Kemalpaşa';

UPDATE conquests 
SET location_name = 'Kemalpaşa (Artvin)'
WHERE location_name = 'Kemalpaşa' AND type = 'ilçe';

-- Kemalpaşa - İzmir (id=35)
UPDATE districts 
SET name = 'Kemalpaşa (İzmir)'
WHERE name = 'Kemalpaşa' AND province_id = 35;

-- Kemer - Antalya (id=7)
UPDATE districts 
SET name = 'Kemer (Antalya)'
WHERE name = 'Kemer' AND province_id = 7;

UPDATE district_colors 
SET district_name = 'Kemer (Antalya)'
WHERE district_name = 'Kemer';

UPDATE color_history 
SET district_name = 'Kemer (Antalya)'
WHERE district_name = 'Kemer';

UPDATE conquests 
SET location_name = 'Kemer (Antalya)'
WHERE location_name = 'Kemer' AND type = 'ilçe';

-- Kemer - Burdur (id=15)
UPDATE districts 
SET name = 'Kemer (Burdur)'
WHERE name = 'Kemer' AND province_id = 15;

-- Köprübaşı - Manisa (id=45)
UPDATE districts 
SET name = 'Köprübaşı (Manisa)'
WHERE name = 'Köprübaşı' AND province_id = 45;

UPDATE district_colors 
SET district_name = 'Köprübaşı (Manisa)'
WHERE district_name = 'Köprübaşı';

UPDATE color_history 
SET district_name = 'Köprübaşı (Manisa)'
WHERE district_name = 'Köprübaşı';

UPDATE conquests 
SET location_name = 'Köprübaşı (Manisa)'
WHERE location_name = 'Köprübaşı' AND type = 'ilçe';

-- Köprübaşı - Trabzon (id=61)
UPDATE districts 
SET name = 'Köprübaşı (Trabzon)'
WHERE name = 'Köprübaşı' AND province_id = 61;

-- Ovacık - Karabük (id=78)
UPDATE districts 
SET name = 'Ovacık (Karabük)'
WHERE name = 'Ovacık' AND province_id = 78;

UPDATE district_colors 
SET district_name = 'Ovacık (Karabük)'
WHERE district_name = 'Ovacık';

UPDATE color_history 
SET district_name = 'Ovacık (Karabük)'
WHERE district_name = 'Ovacık';

UPDATE conquests 
SET location_name = 'Ovacık (Karabük)'
WHERE location_name = 'Ovacık' AND type = 'ilçe';

-- Ovacık - Tunceli (id=62)
UPDATE districts 
SET name = 'Ovacık (Tunceli)'
WHERE name = 'Ovacık' AND province_id = 62;

-- Pazar - Rize (id=53)
UPDATE districts 
SET name = 'Pazar (Rize)'
WHERE name = 'Pazar' AND province_id = 53;

UPDATE district_colors 
SET district_name = 'Pazar (Rize)'
WHERE district_name = 'Pazar';

UPDATE color_history 
SET district_name = 'Pazar (Rize)'
WHERE district_name = 'Pazar';

UPDATE conquests 
SET location_name = 'Pazar (Rize)'
WHERE location_name = 'Pazar' AND type = 'ilçe';

-- Pazar - Tokat (id=60)
UPDATE districts 
SET name = 'Pazar (Tokat)'
WHERE name = 'Pazar' AND province_id = 60;

-- Pınarbaşı - Kastamonu (id=37)
UPDATE districts 
SET name = 'Pınarbaşı (Kastamonu)'
WHERE name = 'Pınarbaşı' AND province_id = 37;

UPDATE district_colors 
SET district_name = 'Pınarbaşı (Kastamonu)'
WHERE district_name = 'Pınarbaşı';

UPDATE color_history 
SET district_name = 'Pınarbaşı (Kastamonu)'
WHERE district_name = 'Pınarbaşı';

UPDATE conquests 
SET location_name = 'Pınarbaşı (Kastamonu)'
WHERE location_name = 'Pınarbaşı' AND type = 'ilçe';

-- Pınarbaşı - Kayseri (id=38)
UPDATE districts 
SET name = 'Pınarbaşı (Kayseri)'
WHERE name = 'Pınarbaşı' AND province_id = 38;

-- Saray - Tekirdağ (id=59)
UPDATE districts 
SET name = 'Saray (Tekirdağ)'
WHERE name = 'Saray' AND province_id = 59;

UPDATE district_colors 
SET district_name = 'Saray (Tekirdağ)'
WHERE district_name = 'Saray';

UPDATE color_history 
SET district_name = 'Saray (Tekirdağ)'
WHERE district_name = 'Saray';

UPDATE conquests 
SET location_name = 'Saray (Tekirdağ)'
WHERE location_name = 'Saray' AND type = 'ilçe';

-- Saray - Van (id=65)
UPDATE districts 
SET name = 'Saray (Van)'
WHERE name = 'Saray' AND province_id = 65;

-- Ulubey - Ordu (id=52)
UPDATE districts 
SET name = 'Ulubey (Ordu)'
WHERE name = 'Ulubey' AND province_id = 52;

UPDATE district_colors 
SET district_name = 'Ulubey (Ordu)'
WHERE district_name = 'Ulubey';

UPDATE color_history 
SET district_name = 'Ulubey (Ordu)'
WHERE district_name = 'Ulubey';

UPDATE conquests 
SET location_name = 'Ulubey (Ordu)'
WHERE location_name = 'Ulubey' AND type = 'ilçe';

-- Ulubey - Uşak (id=64)
UPDATE districts 
SET name = 'Ulubey (Uşak)'
WHERE name = 'Ulubey' AND province_id = 64;

-- Yenice - Çanakkale (id=17)
UPDATE districts 
SET name = 'Yenice (Çanakkale)'
WHERE name = 'Yenice' AND province_id = 17;

UPDATE district_colors 
SET district_name = 'Yenice (Çanakkale)'
WHERE district_name = 'Yenice';

UPDATE color_history 
SET district_name = 'Yenice (Çanakkale)'
WHERE district_name = 'Yenice';

UPDATE conquests 
SET location_name = 'Yenice (Çanakkale)'
WHERE location_name = 'Yenice' AND type = 'ilçe';

-- Yenice - Karabük (id=78)
UPDATE districts 
SET name = 'Yenice (Karabük)'
WHERE name = 'Yenice' AND province_id = 78;

-- Yenipazar - Aydın (id=9)
UPDATE districts 
SET name = 'Yenipazar (Aydın)'
WHERE name = 'Yenipazar' AND province_id = 9;

UPDATE district_colors 
SET district_name = 'Yenipazar (Aydın)'
WHERE district_name = 'Yenipazar';

UPDATE color_history 
SET district_name = 'Yenipazar (Aydın)'
WHERE district_name = 'Yenipazar';

UPDATE conquests 
SET location_name = 'Yenipazar (Aydın)'
WHERE location_name = 'Yenipazar' AND type = 'ilçe';

-- Yenipazar - Bilecik (id=11)
UPDATE districts 
SET name = 'Yenipazar (Bilecik)'
WHERE name = 'Yenipazar' AND province_id = 11;

-- Yenişehir - Bursa (id=16)
UPDATE districts 
SET name = 'Yenişehir (Bursa)'
WHERE name = 'Yenişehir' AND province_id = 16;

UPDATE district_colors 
SET district_name = 'Yenişehir (Bursa)'
WHERE district_name = 'Yenişehir';

UPDATE color_history 
SET district_name = 'Yenişehir (Bursa)'
WHERE district_name = 'Yenişehir';

UPDATE conquests 
SET location_name = 'Yenişehir (Bursa)'
WHERE location_name = 'Yenişehir' AND type = 'ilçe';

-- Yenişehir - Diyarbakır (id=21)
UPDATE districts 
SET name = 'Yenişehir (Diyarbakır)'
WHERE name = 'Yenişehir' AND province_id = 21;

-- Yenişehir - Mersin (id=33)
UPDATE districts 
SET name = 'Yenişehir (Mersin)'
WHERE name = 'Yenişehir' AND province_id = 33;

-- Yeşilyurt - Malatya (id=44)
UPDATE districts 
SET name = 'Yeşilyurt (Malatya)'
WHERE name = 'Yeşilyurt' AND province_id = 44;

UPDATE district_colors 
SET district_name = 'Yeşilyurt (Malatya)'
WHERE district_name = 'Yeşilyurt';

UPDATE color_history 
SET district_name = 'Yeşilyurt (Malatya)'
WHERE district_name = 'Yeşilyurt';

UPDATE conquests 
SET location_name = 'Yeşilyurt (Malatya)'
WHERE location_name = 'Yeşilyurt' AND type = 'ilçe';

-- Yeşilyurt - Tokat (id=60)
UPDATE districts 
SET name = 'Yeşilyurt (Tokat)'
WHERE name = 'Yeşilyurt' AND province_id = 60;
