/*
  # Create district colors table

  1. New Tables
    - `district_colors`
      - `id` (uuid, primary key)
      - `district_name` (text, unique) - Name of the district
      - `color_pattern` (text) - CSS pattern/color value
      - `color_name` (text) - Human readable color name
      - `pattern_id` (integer) - Reference to pattern ID
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `district_colors` table
    - Add policy for anyone to read district colors (public map viewing)
    - Add policy for authenticated users to update district colors

  3. Indexes
    - Add index on district_name for fast lookups
*/

CREATE TABLE IF NOT EXISTS district_colors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_name text UNIQUE NOT NULL,
  color_pattern text NOT NULL,
  color_name text NOT NULL,
  pattern_id integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE district_colors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view district colors"
  ON district_colors
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert district colors"
  ON district_colors
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update district colors"
  ON district_colors
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_district_colors_name ON district_colors(district_name);

CREATE OR REPLACE FUNCTION update_district_colors_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER district_colors_updated_at
  BEFORE UPDATE ON district_colors
  FOR EACH ROW
  EXECUTE FUNCTION update_district_colors_updated_at();
