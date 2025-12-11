/*
  # Create Color History Table for Undo Functionality

  1. New Tables
    - `color_history`
      - `id` (uuid, primary key) - Unique identifier for each history record
      - `district_name` (text) - Name of the district that was colored
      - `color_pattern` (text) - The color/pattern that was applied
      - `color_name` (text) - Human-readable name of the color
      - `pattern_id` (integer) - Reference to the pattern ID
      - `created_at` (timestamptz) - Timestamp when the action was performed
      - `action_order` (integer) - Sequential order of actions for proper undo

  2. Security
    - Enable RLS on `color_history` table
    - Add policy for anyone to read history (for undo operations)
    - Add policy for anyone to insert history (for tracking changes)
    - Add policy for anyone to delete history (for undo operations)

  3. Notes
    - This table stores a history of all color changes
    - The `action_order` helps maintain the sequence of changes
    - Undo operations will remove the most recent entry
*/

CREATE TABLE IF NOT EXISTS color_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_name text NOT NULL,
  color_pattern text NOT NULL,
  color_name text NOT NULL,
  pattern_id integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  action_order integer NOT NULL
);

ALTER TABLE color_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view color history"
  ON color_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can add to color history"
  ON color_history FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can delete from color history"
  ON color_history FOR DELETE
  TO public
  USING (true);

CREATE INDEX IF NOT EXISTS idx_color_history_action_order ON color_history(action_order DESC);
CREATE INDEX IF NOT EXISTS idx_color_history_district_name ON color_history(district_name);
