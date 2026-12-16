import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FicheroPreguntas, type Pregunta } from '../preguntas/esquema';
import {
  PLAN,
  numeroDe,
  preguntasDeTramo,
  prioridadTramo,
  progresoDe,
  siguienteTramo,
  todosLosTramos,
  tramoDe,
  type Tramo,
} from './plan';

// El banco real desde disco, como coherencia.test.ts (cargarBanco es server-only).
const RAIZ = path.join(process.cwd(), 'contenido', 'pistas');
const banco: Pregunta[] = readdirSync(RAIZ).flatMap((pista) =>
  readdirSync(path.join(RAIZ, pista))
    .filter((f) => f.endsWith('.json'))
    .flatMap(
      (f) =>
        FicheroPreguntas.parse(JSON.parse(readFileSync(path.join(RAIZ, pista, f), 'utf8')))
          .preguntas,
    ),
);

describe('el plan contra el banco real', () => {
  it('cada familia de cada tramo existe en el banco', () => {
    const familias = new Set(banco.map((p) => `${p.pista}/${p.familia}`));
    for (const t of todosLosTramos()) {
      for (const f of t.familias) expect(familias, `${t.id}: ${f}`).toContain(f);
    }
  });

  // Un tramo con pocas preguntas se acaba en una sesión a medias y el plan no
  // enseña nada. Ocho de Tipo test llenan casi una sesión de diez.
  it('cada tramo tiene preguntas suficientes para ponerse a prueba', () => {
    for (const t of todosLosTramos()) {
      const minimo = t.modo === 'star' ? 4 : 8;
      expect(preguntasDeTramo(banco, t).length, t.id).toBeGreaterThanOrEqual(minimo);
    }
  });

  it('una pregunta no sale en dos tramos', () => {
    const vistas = new Map<string, string>();
    for (const t of todosLosTramos()) {
      for (const p of preguntasDeTramo(banco, t)) {
        expect(vistas.get(p.id), `${p.id} en ${t.id}`).toBeUndefined();
        vistas.set(p.id, t.id);
      }
    }
  });

  it('no repite tramo, numera en orden y acaba en la entrevista', () => {
    const ids = todosLosTramos().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.at(-1)).toBe('entrevista');
    expect(numeroDe(tramoDe('web')!)).toBe(1);
    expect(PLAN[0]!.id).toBe('base');
  });
});

describe('progreso y orden', () => {
  const [tramo, segundo] = todosLosTramos() as [Tramo, Tramo];
  const preguntas = preguntasDeTramo(banco, tramo);
  const tarjeta = (state: number, scheduled_days = 0) => ({ state, scheduled_days });

  it('solo nivel junior y en el orden de las familias del tramo', () => {
    expect(preguntas.every((p) => p.nivelMinimo === 'junior')).toBe(true);
    const orden = preguntas.map((p) => tramo.familias.indexOf(`${p.pista}/${p.familia}` as never));
    expect([...orden].sort((a, b) => a - b)).toEqual(orden);
  });

  it('cuenta vistas y dominadas (repaso a 21 días o más)', () => {
    const [a, b, c] = preguntas as [Pregunta, Pregunta, Pregunta];
    const tarjetas = new Map([
      [a.id, tarjeta(2, 30)],
      [b.id, tarjeta(2, 5)],
      [c.id, tarjeta(1)],
    ]);
    expect(progresoDe(preguntas, tarjetas)).toEqual({
      total: preguntas.length,
      vistas: 3,
      dominadas: 1,
    });
  });

  it('la recomendación es el primer tramo con algo sin ver', () => {
    expect(siguienteTramo(banco, new Map())?.id).toBe(tramo.id);
    const todasLasDelPrimero = new Map(preguntas.map((p) => [p.id, tarjeta(2, 3)]));
    expect(siguienteTramo(banco, todasLasDelPrimero)?.id).toBe(segundo.id);
  });

  it('pone primero lo no visto y no cambia el orden con lo respondido en la sesión', () => {
    const [a, b] = preguntas as [Pregunta, Pregunta];
    const antes = prioridadTramo(preguntas, new Map([[b.id, tarjeta(2)]]), []);
    expect(antes).not.toContain(b.id);
    expect(antes[0]).toBe(a.id);
    // Respondes la primera en esta sesión: ahora tiene tarjeta, pero sigue en su sitio.
    const despues = prioridadTramo(
      preguntas,
      new Map([
        [a.id, tarjeta(1)],
        [b.id, tarjeta(2)],
      ]),
      [a.id],
    );
    expect(despues).toEqual(antes);
  });
});
