import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Province {
  id: number;
  name: string;
  region: string;
  created_at: string;
}

export interface District {
  id: number;
  province_id: number;
  name: string;
  created_at: string;
}

export interface Assignment {
  id: string;
  province_id: number;
  assigned_name: string;
  color: string;
  pattern: string;
  created_at: string;
  updated_at: string;
}

export interface DistrictAssignment {
  id: string;
  district_id: number;
  assigned_name: string;
  color: string;
  pattern: string;
  created_at: string;
  updated_at: string;
}
