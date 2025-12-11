/*
  # Add Alliance Separation and Betrayal System

  1. Changes
    - Add `separation_tokens` column to track mutual separation agreement tokens
    - Add `betrayal_tokens` column to track who initiated betrayal
    - Add `imprisoned` boolean to track if conqueror is in prison
    - Add `imprisoned_by` to track who imprisoned this conqueror
    - Add `alliance_tokens` to track communication tokens between allies
  
  2. Security
    - No changes to RLS policies needed
    - All operations managed through existing authenticated policies
*/

-- Add new columns for separation and betrayal system
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'separation_tokens'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN separation_tokens integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'betrayal_tokens'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN betrayal_tokens integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'imprisoned'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN imprisoned boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'imprisoned_by'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN imprisoned_by uuid;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conquerors' AND column_name = 'alliance_tokens'
  ) THEN
    ALTER TABLE conquerors ADD COLUMN alliance_tokens integer DEFAULT 0;
  END IF;
END $$;