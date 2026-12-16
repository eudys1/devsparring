// El cliente de Supabase con los tipos de la base. Los tipos los genera la CLI
// (tipos.ts, workflow migraciones-supabase.yml): no se editan a mano. Así, si una
// migración cambia o borra una columna, el compilador avisa de todo lo que la usa.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './tipos';

export type Db = SupabaseClient<Database>;
