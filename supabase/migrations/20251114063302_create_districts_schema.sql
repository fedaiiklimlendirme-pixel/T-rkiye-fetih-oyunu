/*
  # Create Districts Schema

  ## Overview
  This migration creates tables for storing district (ilçe) data and their assignments.

  ## New Tables
  
  ### `districts`
  - `id` (integer, primary key) - Unique district identifier
  - `province_id` (integer, foreign key) - References provinces table
  - `name` (text) - District name
  - `created_at` (timestamptz) - Record creation timestamp

  ### `district_assignments`
  - `id` (uuid, primary key) - Unique assignment identifier
  - `district_id` (integer, foreign key) - References districts table
  - `assigned_name` (text) - Name/label for the assignment
  - `color` (text) - Color code for the district
  - `pattern` (text) - Pattern type (solid, stripes, dots, etc.)
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on both tables
  - Add policies for authenticated users to manage their data

  ## Notes
  - Districts are linked to provinces via foreign key
  - Each district can have one assignment
  - Assignments support colors and patterns like province assignments
*/

-- Create districts table
CREATE TABLE IF NOT EXISTS districts (
  id integer PRIMARY KEY,
  province_id integer NOT NULL REFERENCES provinces(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create district_assignments table
CREATE TABLE IF NOT EXISTS district_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id integer NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  assigned_name text NOT NULL,
  color text NOT NULL DEFAULT '#3b82f6',
  pattern text NOT NULL DEFAULT 'solid',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(district_id)
);

-- Enable RLS
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE district_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for districts
CREATE POLICY "Allow public read access to districts"
  ON districts
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to insert districts"
  ON districts
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update districts"
  ON districts
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete districts"
  ON districts
  FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for district_assignments
CREATE POLICY "Allow public read access to district assignments"
  ON district_assignments
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to insert district assignments"
  ON district_assignments
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update district assignments"
  ON district_assignments
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete district assignments"
  ON district_assignments
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_districts_province_id ON districts(province_id);
CREATE INDEX IF NOT EXISTS idx_district_assignments_district_id ON district_assignments(district_id);
