import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables belum dikonfigurasi lengkap.');
}

export const supabase = createClient(
  supabaseUrl || 'https://nxovueuajbbjleaxuzpv.supabase.co',
  supabaseAnonKey || ''
);
