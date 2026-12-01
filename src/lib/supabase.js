import { createClient } from '@supabase/supabase-js';

const rawUrl = String(import.meta.env. VITE_SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const rawAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured =
  Boolean(rawUrl && rawAnonKey) &&
  rawUrl.startsWith('http') &&
  !rawUrl.includes('your_supabase_url_here');

const supabaseUrl = isSupabaseConfigured
  ? rawUrl
  : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured
  ? rawAnonKey
  : 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const STORAGE_BUCKET = 'avatars';

export const getPublicUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data?.publicUrl || null;
};
