// Cliente de Supabase para Client Components. Solo usa la clave publishable.
'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './tipos';

export function supabaseNavegador() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
