import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// The publishable key is designed to be public (it ships to the browser anyway),
// so these defaults let the site work without extra env setup. Env vars override them.
const DEFAULT_SUPABASE_URL = 'https://xqukyxvfkxajuisjvmim.supabase.co'
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_jrcceXI1YF-CV0lT5h6ldg_7c8JSsGw'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null

export const PRODUCT_IMAGES_BUCKET = 'product-images'

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are missing.')
  }
  return supabase
}
