/*
  # Add Alliance System to Conquerors

  1. Changes
    - Add `alliance_id` column to `conquerors` table to track which alliance a conqueror belongs to
    - Add `alliance_leader` boolean to track which conqueror is the primary one in the alliance
    - Conquerors in the same alliance will share the same `alliance_id`
    - The alliance_leader will be the first one who created the alliance
  
  2. Security
    - No changes to RLS policies needed
    - Alliances are managed through updates to the conquerors table
*/

-- Add alliance columns to conquerors table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'alliance_id'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN alliance_id uuid;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'alliance_leader'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN alliance_leader boolean DEFAULT false;
  END IF;
END $$;

-- Add index for faster alliance queries
CREATE INDEX IF NOT EXISTS idx_conquerors_alliance_id ON conquerors(alliance_id);