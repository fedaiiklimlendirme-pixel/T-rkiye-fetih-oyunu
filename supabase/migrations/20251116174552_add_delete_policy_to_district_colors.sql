/*
  # Add DELETE policy to district_colors table

  1. Changes
    - Add DELETE policy to district_colors table so users can delete records

  2. Security
    - Allow public users to delete district colors
*/

CREATE POLICY "Anyone can delete district colors"
  ON district_colors
  FOR DELETE
  TO public
  USING (true);
