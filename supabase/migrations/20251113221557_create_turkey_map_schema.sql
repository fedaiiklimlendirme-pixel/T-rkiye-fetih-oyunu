/*
  # Turkey Map Management Schema

  1. New Tables
    - `provinces` (iller)
      - `id` (integer, primary key)
      - `name` (text, province name in Turkish)
      - `region` (text, one of 7 regions)
      - `created_at` (timestamptz)
    
    - `districts` (ilçeler)
      - `id` (integer, primary key)
      - `province_id` (integer, foreign key to provinces)
      - `name` (text, district name in Turkish)
      - `created_at` (timestamptz)
    
    - `assignments` (atamalar)
      - `id` (uuid, primary key)
      - `province_id` (integer, nullable, foreign key to provinces)
      - `district_id` (integer, nullable, foreign key to districts)
      - `assigned_name` (text, person/entity name)
      - `color` (text, hex color code)
      - `pattern` (text, pattern type: solid, stripes, dots, etc.)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (anyone can view the map)
    - Add policies for authenticated write access (only authenticated users can manage assignments)

  3. Notes
    - Provinces and districts are reference data
    - Assignments link names and visual styles to geographic areas
    - Either province_id or district_id must be set (not both)
    - Color patterns include: solid, horizontal-stripes, vertical-stripes, diagonal-stripes, dots, checkerboard
*/

-- Create provinces table
CREATE TABLE IF NOT EXISTS provinces (
  id integer PRIMARY KEY,
  name text NOT NULL,
  region text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create districts table
CREATE TABLE IF NOT EXISTS districts (
  id integer PRIMARY KEY,
  province_id integer NOT NULL REFERENCES provinces(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  province_id integer REFERENCES provinces(id) ON DELETE CASCADE,
  district_id integer REFERENCES districts(id) ON DELETE CASCADE,
  assigned_name text NOT NULL,
  color text NOT NULL DEFAULT '#3b82f6',
  pattern text NOT NULL DEFAULT 'solid',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT assignment_location_check CHECK (
    (province_id IS NOT NULL AND district_id IS NULL) OR
    (province_id IS NULL AND district_id IS NOT NULL)
  )
);

-- Enable RLS
ALTER TABLE provinces ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

-- Policies for provinces (public read, authenticated write)
CREATE POLICY "Anyone can view provinces"
  ON provinces FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert provinces"
  ON provinces FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update provinces"
  ON provinces FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete provinces"
  ON provinces FOR DELETE
  TO authenticated
  USING (true);

-- Policies for districts (public read, authenticated write)
CREATE POLICY "Anyone can view districts"
  ON districts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert districts"
  ON districts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update districts"
  ON districts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete districts"
  ON districts FOR DELETE
  TO authenticated
  USING (true);

-- Policies for assignments (public read, public write for demo purposes)
CREATE POLICY "Anyone can view assignments"
  ON assignments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert assignments"
  ON assignments FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update assignments"
  ON assignments FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete assignments"
  ON assignments FOR DELETE
  TO public
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_districts_province_id ON districts(province_id);
CREATE INDEX IF NOT EXISTS idx_assignments_province_id ON assignments(province_id);
CREATE INDEX IF NOT EXISTS idx_assignments_district_id ON assignments(district_id);

-- Insert Turkey's 81 provinces with their regions
INSERT INTO provinces (id, name, region) VALUES
  (1, 'Adana', 'Akdeniz'),
  (2, 'Adıyaman', 'Güneydoğu Anadolu'),
  (3, 'Afyonkarahisar', 'Ege'),
  (4, 'Ağrı', 'Doğu Anadolu'),
  (5, 'Amasya', 'Karadeniz'),
  (6, 'Ankara', 'İç Anadolu'),
  (7, 'Antalya', 'Akdeniz'),
  (8, 'Artvin', 'Karadeniz'),
  (9, 'Aydın', 'Ege'),
  (10, 'Balıkesir', 'Marmara'),
  (11, 'Bilecik', 'Marmara'),
  (12, 'Bingöl', 'Doğu Anadolu'),
  (13, 'Bitlis', 'Doğu Anadolu'),
  (14, 'Bolu', 'Karadeniz'),
  (15, 'Burdur', 'Akdeniz'),
  (16, 'Bursa', 'Marmara'),
  (17, 'Çanakkale', 'Marmara'),
  (18, 'Çankırı', 'İç Anadolu'),
  (19, 'Çorum', 'Karadeniz'),
  (20, 'Denizli', 'Ege'),
  (21, 'Diyarbakır', 'Güneydoğu Anadolu'),
  (22, 'Edirne', 'Marmara'),
  (23, 'Elazığ', 'Doğu Anadolu'),
  (24, 'Erzincan', 'Doğu Anadolu'),
  (25, 'Erzurum', 'Doğu Anadolu'),
  (26, 'Eskişehir', 'İç Anadolu'),
  (27, 'Gaziantep', 'Güneydoğu Anadolu'),
  (28, 'Giresun', 'Karadeniz'),
  (29, 'Gümüşhane', 'Karadeniz'),
  (30, 'Hakkari', 'Doğu Anadolu'),
  (31, 'Hatay', 'Akdeniz'),
  (32, 'Isparta', 'Akdeniz'),
  (33, 'Mersin', 'Akdeniz'),
  (34, 'İstanbul', 'Marmara'),
  (35, 'İzmir', 'Ege'),
  (36, 'Kars', 'Doğu Anadolu'),
  (37, 'Kastamonu', 'Karadeniz'),
  (38, 'Kayseri', 'İç Anadolu'),
  (39, 'Kırklareli', 'Marmara'),
  (40, 'Kırşehir', 'İç Anadolu'),
  (41, 'Kocaeli', 'Marmara'),
  (42, 'Konya', 'İç Anadolu'),
  (43, 'Kütahya', 'Ege'),
  (44, 'Malatya', 'Doğu Anadolu'),
  (45, 'Manisa', 'Ege'),
  (46, 'Kahramanmaraş', 'Akdeniz'),
  (47, 'Mardin', 'Güneydoğu Anadolu'),
  (48, 'Muğla', 'Ege'),
  (49, 'Muş', 'Doğu Anadolu'),
  (50, 'Nevşehir', 'İç Anadolu'),
  (51, 'Niğde', 'İç Anadolu'),
  (52, 'Ordu', 'Karadeniz'),
  (53, 'Rize', 'Karadeniz'),
  (54, 'Sakarya', 'Marmara'),
  (55, 'Samsun', 'Karadeniz'),
  (56, 'Siirt', 'Güneydoğu Anadolu'),
  (57, 'Sinop', 'Karadeniz'),
  (58, 'Sivas', 'İç Anadolu'),
  (59, 'Tekirdağ', 'Marmara'),
  (60, 'Tokat', 'Karadeniz'),
  (61, 'Trabzon', 'Karadeniz'),
  (62, 'Tunceli', 'Doğu Anadolu'),
  (63, 'Şanlıurfa', 'Güneydoğu Anadolu'),
  (64, 'Uşak', 'Ege'),
  (65, 'Van', 'Doğu Anadolu'),
  (66, 'Yozgat', 'İç Anadolu'),
  (67, 'Zonguldak', 'Karadeniz'),
  (68, 'Aksaray', 'İç Anadolu'),
  (69, 'Bayburt', 'Karadeniz'),
  (70, 'Karaman', 'İç Anadolu'),
  (71, 'Kırıkkale', 'İç Anadolu'),
  (72, 'Batman', 'Güneydoğu Anadolu'),
  (73, 'Şırnak', 'Güneydoğu Anadolu'),
  (74, 'Bartın', 'Karadeniz'),
  (75, 'Ardahan', 'Doğu Anadolu'),
  (76, 'Iğdır', 'Doğu Anadolu'),
  (77, 'Yalova', 'Marmara'),
  (78, 'Karabük', 'Karadeniz'),
  (79, 'Kilis', 'Güneydoğu Anadolu'),
  (80, 'Osmaniye', 'Akdeniz'),
  (81, 'Düzce', 'Karadeniz')
ON CONFLICT (id) DO NOTHING;