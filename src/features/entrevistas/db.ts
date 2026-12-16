import 'server-only';
import type { Db } from '@/lib/supabase/db';
import { registrarErrorDb } from '@/lib/supabase/errores';
import type { NuevaEntrevista } from './esquema';

export type Entrevista = NuevaEntrevista & { id: string; creada_en: string };

export async function listarEntrevistas(db: Db, userId: string): Promise<Entrevista[]> {
  const { data } = await db
    .from('entrevistas')
    .select('*')
    .eq('user_id', userId)
    .order('fecha', { ascending: false });
  return (data ?? []) as Entrevista[];
}

export async function crearEntrevista(
  db: Db,
  userId: string,
  e: NuevaEntrevista,
): Promise<{ ok: boolean }> {
  const { error } = await db.from('entrevistas').insert({ user_id: userId, ...e });
  if (error) registrarErrorDb('crearEntrevista', error);
  return { ok: !error };
}

export async function borrarEntrevista(db: Db, id: string): Promise<{ ok: boolean }> {
  const { error } = await db.from('entrevistas').delete().eq('id', id);
  return { ok: !error };
}
