'use server';

import { redirect } from 'next/navigation';
import { obtenerPerfil } from '@/features/cuenta/db';
import { tramoDe } from '@/features/desde-cero/plan';
import { crearSesion } from '@/features/sesion/db';
import { supabaseServidor, usuarioActual } from '@/lib/supabase/server';

// "Ponte a prueba": una sesión del modo del tramo, a nivel junior, solo con sus
// familias. La página de la sesión pone primero lo que aún no has visto.
export async function empezarTramo(form: FormData): Promise<void> {
  const usuario = await usuarioActual();
  if (!usuario) redirect('/entrar');
  const tramo = tramoDe(String(form.get('tramo') ?? ''));
  if (!tramo) redirect('/desde-cero?error=datos');
  const db = await supabaseServidor();
  const perfil = await obtenerPerfil(db, usuario.id);
  const r = await crearSesion(db, usuario.id, {
    modo: tramo.modo,
    nivel: 'junior',
    idioma: perfil.idioma,
    familias: tramo.familias,
  });
  if (!r.ok) redirect(`/desde-cero/${tramo.id}?error=db`);
  redirect(`/practicar/${r.id}`);
}
