// Acceso a sesiones y respuestas. Recibe el cliente de Supabase ya autenticado;
// el RLS garantiza que cada usuario solo toca lo suyo.
import 'server-only';
import type { Modo, Nivel, Pista } from '../preguntas/esquema';
import type { Db } from '@/lib/supabase/db';
import type { Json } from '@/lib/supabase/tipos';
import { registrarErrorDb } from '@/lib/supabase/errores';

export type Sesion = {
  id: string;
  user_id: string;
  modo: Modo;
  nivel: Nivel;
  idioma: 'es' | 'en';
  pista: Pista | null;
  // Las pistas de tu stack con las que se eligieron sus preguntas (null = todas).
  pistas: Pista[] | null;
  // Las familias de un tramo de ruta ("pista/familia"); null = sesión normal.
  familias: string[] | null;
  semilla: number;
  iniciada_en: string;
  terminada_en: string | null;
};

export type NuevaRespuesta = {
  sesionId: string;
  preguntaId: string;
  preguntaVersion: number;
  respuesta: string;
  resultadoTests?: Json;
  correccion?: Json;
  puntuacion?: number;
  modelo?: string;
  versionRubrica?: number;
  duracionMs?: number;
};

export async function crearSesion(
  db: Db,
  userId: string,
  datos: {
    modo: Modo;
    nivel: Nivel;
    idioma: 'es' | 'en';
    pista?: Pista;
    pistas?: Pista[];
    familias?: string[];
  },
): Promise<{ ok: true; id: string } | { ok: false; code: 'db' }> {
  const { data, error } = await db
    .from('sesiones')
    .insert({
      user_id: userId,
      modo: datos.modo,
      nivel: datos.nivel,
      idioma: datos.idioma,
      pista: datos.pista ?? null,
      // Solo si hay stack: así no se escribe la columna mientras no haga falta.
      ...(datos.pistas?.length ? { pistas: datos.pistas } : {}),
      ...(datos.familias?.length ? { familias: datos.familias } : {}),
      semilla: Math.floor(Math.random() * 2 ** 31),
    })
    .select('id')
    .single();
  if (error || !data) {
    registrarErrorDb('crearSesion', error);
    return { ok: false, code: 'db' };
  }
  return { ok: true, id: data.id as string };
}

export async function obtenerSesion(db: Db, id: string): Promise<Sesion | null> {
  const { data } = await db.from('sesiones').select('*').eq('id', id).maybeSingle();
  return (data as Sesion | null) ?? null;
}

export async function terminarSesion(db: Db, id: string): Promise<void> {
  await db.from('sesiones').update({ terminada_en: new Date().toISOString() }).eq('id', id);
}

export async function guardarRespuesta(
  db: Db,
  userId: string,
  r: NuevaRespuesta,
): Promise<{ ok: true; id: string } | { ok: false; code: 'db' }> {
  const { data, error } = await db
    .from('respuestas')
    .insert({
      user_id: userId,
      sesion_id: r.sesionId,
      pregunta_id: r.preguntaId,
      pregunta_version: r.preguntaVersion,
      respuesta: r.respuesta,
      resultado_tests: r.resultadoTests ?? null,
      correccion: r.correccion ?? null,
      puntuacion: r.puntuacion ?? null,
      modelo: r.modelo ?? null,
      version_rubrica: r.versionRubrica ?? null,
      duracion_ms: r.duracionMs ?? null,
    })
    .select('id')
    .single();
  if (error || !data) {
    registrarErrorDb('guardarRespuesta', error);
    return { ok: false, code: 'db' };
  }
  return { ok: true, id: data.id as string };
}

// Ids ya respondidos en una sesión, para retomarla donde se dejó.
export async function respondidasEnSesion(db: Db, sesionId: string): Promise<string[]> {
  const { data } = await db.from('respuestas').select('pregunta_id').eq('sesion_id', sesionId);
  return ((data ?? []) as { pregunta_id: string }[]).map((x) => x.pregunta_id);
}

export type ResumenRespuesta = {
  id: string;
  pregunta_id: string;
  puntuacion: number | null;
  creada_en: string;
  modo: Modo;
};

export async function ultimasRespuestas(
  db: Db,
  userId: string,
  n = 8,
): Promise<ResumenRespuesta[]> {
  const { data } = await db
    .from('respuestas')
    .select('id, pregunta_id, puntuacion, creada_en, sesiones(modo)')
    .eq('user_id', userId)
    .order('creada_en', { ascending: false })
    .limit(n);
  return (
    (data ?? []) as unknown as (Omit<ResumenRespuesta, 'modo'> & {
      sesiones: { modo: Modo } | null;
    })[]
  ).map((x) => ({
    id: x.id,
    pregunta_id: x.pregunta_id,
    puntuacion: x.puntuacion,
    creada_en: x.creada_en,
    modo: x.sesiones?.modo ?? 'flash',
  }));
}

export async function contarRespuestas(db: Db, userId: string): Promise<number> {
  const { count } = await db
    .from('respuestas')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  return count ?? 0;
}

export type SesionAbierta = Sesion & { respondidas: number };

// Las sesiones sin terminar de la última semana, todas, para retomarlas desde
// Inicio. Antes solo se veía la última y las demás quedaban olvidadas.
export async function sesionesAbiertas(db: Db, userId: string): Promise<SesionAbierta[]> {
  const hace = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await db
    .from('sesiones')
    .select('*, respuestas(count)')
    .eq('user_id', userId)
    .is('terminada_en', null)
    .gte('iniciada_en', hace)
    .order('iniciada_en', { ascending: false })
    .limit(8);
  return ((data ?? []) as (Sesion & { respuestas: { count: number }[] })[]).map(
    ({ respuestas, ...s }) => ({
      ...s,
      pistas: s.pistas ?? null,
      respondidas: respuestas[0]?.count ?? 0,
    }),
  );
}

export type SesionTerminada = Sesion & { notas: { pregunta_id: string; nota: 1 | 2 | 3 | 4 }[] };

// Las sesiones terminadas, de la más reciente a la más antigua, con la nota de
// cada respuesta: el historial pinta con eso el resumen de cada informe sin
// abrirlo. El informe entero se rehace al entrar en él.
export async function sesionesTerminadas(
  db: Db,
  userId: string,
  limite = 60,
): Promise<SesionTerminada[]> {
  const { data, error } = await db
    .from('sesiones')
    .select('*, respuestas(pregunta_id, repasos(nota))')
    .eq('user_id', userId)
    .not('terminada_en', 'is', null)
    .order('terminada_en', { ascending: false })
    .limit(limite);
  if (error) registrarErrorDb('sesionesTerminadas', error);
  return (
    (data ?? []) as (Sesion & {
      respuestas: { pregunta_id: string; repasos: { nota: 1 | 2 | 3 | 4 }[] }[];
    })[]
  ).map(({ respuestas, ...s }) => ({
    ...s,
    pistas: s.pistas ?? null,
    notas: respuestas.flatMap((r) =>
      r.repasos[0] ? [{ pregunta_id: r.pregunta_id, nota: r.repasos[0].nota }] : [],
    ),
  }));
}

export type RespuestaDeSesion = {
  pregunta_id: string;
  puntuacion: number | null;
  duracion_ms: number | null;
  nota: 1 | 2 | 3 | 4 | null;
};

// Lo respondido en una sesión con su nota de repaso: es lo que cuenta el informe.
export async function respuestasDeSesion(db: Db, sesionId: string): Promise<RespuestaDeSesion[]> {
  const { data } = await db
    .from('respuestas')
    .select('pregunta_id, puntuacion, duracion_ms, creada_en, repasos(nota)')
    .eq('sesion_id', sesionId)
    .order('creada_en', { ascending: true });
  return (
    (data ?? []) as {
      pregunta_id: string;
      puntuacion: number | null;
      duracion_ms: number | null;
      repasos: { nota: 1 | 2 | 3 | 4 }[];
    }[]
  ).map((r) => ({
    pregunta_id: r.pregunta_id,
    puntuacion: r.puntuacion,
    duracion_ms: r.duracion_ms,
    nota: r.repasos[0]?.nota ?? null,
  }));
}

// Días (AAAA-MM-DD, hora local del servidor) con al menos una respuesta en las
// últimas semanas: con eso se calcula la racha.
export async function diasConRespuesta(db: Db, userId: string, semanas = 8): Promise<string[]> {
  const desde = new Date(Date.now() - semanas * 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await db
    .from('respuestas')
    .select('creada_en')
    .eq('user_id', userId)
    .gte('creada_en', desde);
  const dias = new Set(
    ((data ?? []) as { creada_en: string }[]).map((x) => x.creada_en.slice(0, 10)),
  );
  return [...dias].sort();
}
