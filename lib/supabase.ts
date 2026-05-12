// lib/supabase.ts
// This file creates the Supabase client used throughout the app.
// It reads your credentials from .env.local automatically.

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Singleton for client components
export const supabase = createClient()
