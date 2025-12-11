/*
  # Add person name to color patterns

  1. Changes
    - Add `person_name` column to `district_colors` table
    - Allow colors to have associated person names
    - No RLS changes needed as existing policies cover this
  
  2. Notes
    - This replaces the person_id relationship
    - Names are stored directly with colors
    - Simpler structure for color-person assignment
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'district_colors' AND column_name = 'person_name'
  ) THEN
    ALTER TABLE district_colors ADD COLUMN person_name text;
  END IF;
END $$;
