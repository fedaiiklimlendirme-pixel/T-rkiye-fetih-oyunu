/*
  # Create Person and Color Assignment System

  1. New Tables
    - `persons`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `color_pattern` (text)
      - `color_name` (text)
      - `pattern_id` (integer)
      - `created_at` (timestamptz)
  
    - `province_assignments`
      - `id` (uuid, primary key)
      - `person_id` (uuid, foreign key to persons)
      - `province_name` (text)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Allow public read access for viewing
    - Allow public insert/update/delete for demo purposes
  
  3. Notes
    - Each person has one color assigned
    - Multiple provinces can be assigned to one person
    - Province assignments determine province coloring
*/

CREATE TABLE IF NOT EXISTS persons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  color_pattern text NOT NULL,
  color_name text NOT NULL,
  pattern_id integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS province_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
  province_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(province_name)
);

ALTER TABLE persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE province_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view persons"
  ON persons FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert persons"
  ON persons FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update persons"
  ON persons FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete persons"
  ON persons FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Anyone can view province assignments"
  ON province_assignments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert province assignments"
  ON province_assignments FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update province assignments"
  ON province_assignments FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete province assignments"
  ON province_assignments FOR DELETE
  TO public
  USING (true);
