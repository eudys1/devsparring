// Desde cero: un solo plan para quien está verde o hace tiempo que no prepara
// entrevistas, en vez de un menú de siete modos y cinco niveles. No se elige
// ruta: una oferta que interesa puede pedir algo distinto de lo que esperabas,
// así que se prepara un poco de todo, con una recomendación de por dónde empezar
// (decisión de Eudys, 16-12-2026). El orden es la recomendación; cualquier
// tramo se puede abrir cuando quieras.
//
// Cada tramo tiene dos pasos, "aprende" (leer la respuesta explicada) y "ponte
// a prueba" (Tipo test del tramo), y luego manda la repetición espaciada: para
// un novato, el ejemplo resuelto antes de practicar tiene evidencia alta
// (ciencia-del-aprendizaje.md, sección 7; docs/research/entrevistas-con-ia-2026.md).
//
// Puro: sin I/O.
import type { Modo, Pista, Pregunta } from '../preguntas/esquema';
import { paraModo, paraNivel, publicadas } from '../preguntas/filtrar';

export type Tramo = {
  id: string;
  titulo: string;
  // Qué te llevas de este tramo, en una frase para la lista.
  frase: string;
  // "pista/familia" en el orden en que se aprenden.
  familias: `${Pista}/${string}`[];
  // Cómo se pone a prueba: Tipo test casi siempre; STAR para la entrevista en sí.
  modo: Extract<Modo, 'flash' | 'star'>;
};

const TRAMOS = {
  web: {
    id: 'web',
    titulo: 'La web por dentro',
    frase: 'Qué pasa entre el navegador y el servidor, HTML con sentido y lo básico de CSS.',
    familias: ['web/http', 'web/html', 'web/css', 'web/api-rest-graphql'],
    modo: 'flash',
  },
  'js-base': {
    id: 'js-base',
    titulo: 'JavaScript: lo primero',
    frase: 'Tipos, variables, funciones y las rarezas que caen en todas las entrevistas.',
    familias: [
      'javascript/tipos-coercion',
      'javascript/scope-hoisting',
      'javascript/es-moderno',
      'javascript/closures',
      'javascript/this-prototipos',
    ],
    modo: 'flash',
  },
  'js-datos': {
    id: 'js-datos',
    titulo: 'JavaScript: datos y asincronía',
    frase: 'Arrays, objetos, promesas y async/await, y cómo se habla con el DOM.',
    familias: [
      'javascript/arrays-objetos',
      'javascript/asincronia',
      'javascript/modulos',
      'javascript/dom-eventos',
    ],
    modo: 'flash',
  },
  'ts-base': {
    id: 'ts-base',
    titulo: 'TypeScript sin miedo',
    frase: 'Tipar sin pelearte: interfaces, uniones, any frente a unknown y la configuración.',
    familias: ['typescript/tipos-interfaces', 'typescript/clases', 'typescript/configuracion'],
    modo: 'flash',
  },
  codigo: {
    id: 'codigo',
    titulo: 'Código que se entiende',
    frase: 'Objetos, algoritmos sencillos y lo que hace que un código se pueda mantener.',
    familias: ['fundamentos/poo', 'fundamentos/algoritmos', 'fundamentos/clean-code'],
    modo: 'flash',
  },
  herramientas: {
    id: 'herramientas',
    titulo: 'Git y tests',
    frase: 'Ramas, merge, conflictos, y qué probar y cómo cuando te lo preguntan.',
    familias: ['fundamentos/git', 'fundamentos/testing'],
    modo: 'flash',
  },
  'react-base': {
    id: 'react-base',
    titulo: 'React: componentes y estado',
    frase: 'Componentes, props, estado, listas, formularios y los hooks de cada día.',
    familias: ['react/fundamentos', 'react/hooks'],
    modo: 'flash',
  },
  'react-sigue': {
    id: 'react-sigue',
    titulo: 'React: cuándo se pinta y cómo se organiza',
    frase:
      'Por qué un componente se vuelve a pintar y los patrones que vas a ver en un código real.',
    familias: ['react/renderizado', 'react/patrones', 'react/estado'],
    modo: 'flash',
  },
  'node-base': {
    id: 'node-base',
    titulo: 'Node y tu primera API',
    frase: 'npm, módulos, Express, middlewares y cómo se manejan los errores en servidor.',
    familias: ['node/fundamentos', 'node/frameworks', 'node/errores-validacion', 'node/produccion'],
    modo: 'flash',
  },
  'sql-base': {
    id: 'sql-base',
    titulo: 'Bases de datos y SQL',
    frase: 'Consultas, JOIN, claves y cómo se modela una tabla sin liarla.',
    familias: ['datos/sql', 'datos/modelado'],
    modo: 'flash',
  },
  'csharp-base': {
    id: 'csharp-base',
    titulo: 'C# y ASP.NET Core',
    frase: 'Lo que te preguntan de C#, cómo se monta una API en .NET y EF Core por encima.',
    familias: ['dotnet/csharp', 'dotnet/aspnet-core', 'dotnet/ef-core'],
    modo: 'flash',
  },
  ia: {
    id: 'ia',
    titulo: 'Programar con IA',
    frase: 'Cómo funciona por dentro y cómo se usa sin dejar de entender lo que entregas.',
    familias: ['ia/llm-fundamentos', 'ia/uso-diario-ia', 'ia/programar-con-agentes'],
    modo: 'flash',
  },
  entrevista: {
    id: 'entrevista',
    titulo: 'La entrevista en sí',
    frase: 'Háblame de ti, por qué quieres cambiar y contar una experiencia con orden.',
    familias: ['comportamental/rrhh', 'comportamental/star'],
    modo: 'star',
  },
} satisfies Record<string, Tramo>;

export type Bloque = {
  id: string;
  titulo: string;
  // Para qué sirve el bloque y cuándo saltar a él, en una línea.
  consejo: string;
  tramos: Tramo[];
};

// Los bloques agrupan de verdad: la base vale para cualquier oferta; frontend y
// backend se pueden adelantar si una oferta concreta lo pide; la entrevista
// cierra. Dentro de cada bloque, el orden es el de aprender.
export const PLAN: readonly Bloque[] = [
  {
    id: 'base',
    titulo: 'La base',
    consejo: 'Sirve para cualquier oferta, de frontend, de backend o fullstack. Empieza aquí.',
    tramos: [
      TRAMOS.web,
      TRAMOS['js-base'],
      TRAMOS['js-datos'],
      TRAMOS['ts-base'],
      TRAMOS.codigo,
      TRAMOS.herramientas,
    ],
  },
  {
    id: 'frontend',
    titulo: 'Frontend',
    consejo: 'React es lo que más piden las ofertas de frontend y de fullstack.',
    tramos: [TRAMOS['react-base'], TRAMOS['react-sigue']],
  },
  {
    id: 'backend',
    titulo: 'Backend',
    consejo: 'Node o .NET, y bases de datos. Si la oferta que te interesa es de uno, adelanta ese.',
    tramos: [TRAMOS['node-base'], TRAMOS['sql-base'], TRAMOS['csharp-base']],
  },
  {
    id: 'entrevista',
    titulo: 'La entrevista',
    consejo: 'Cómo hablar de la IA que usas y la parte de contar quién eres.',
    tramos: [TRAMOS.ia, TRAMOS.entrevista],
  },
];

export function tramoDe(id: string): Tramo | undefined {
  return (TRAMOS as Record<string, Tramo>)[id];
}

export function todosLosTramos(): Tramo[] {
  return PLAN.flatMap((b) => b.tramos);
}

/** Posición del tramo en el plan, contando desde 1. */
export function numeroDe(tramo: Pick<Tramo, 'id'>): number {
  return todosLosTramos().findIndex((t) => t.id === tramo.id) + 1;
}

const clave = (p: Pick<Pregunta, 'pista' | 'familia'>) => `${p.pista}/${p.familia}`;

/**
 * Las preguntas de un tramo, en el orden en que se aprenden: las familias en el
 * orden del tramo y, dentro, el del fichero (que va de lo básico a lo demás).
 * Solo nivel junior y solo las que se pueden poner a prueba en el modo del
 * tramo: así lo que se lee en "aprende" es lo mismo que luego se pregunta.
 */
export function preguntasDeTramo(
  banco: Pregunta[],
  tramo: { familias: readonly string[]; modo: Modo },
): Pregunta[] {
  const candidatas = paraModo(paraNivel(publicadas(banco), 'junior'), tramo.modo);
  return tramo.familias.flatMap((f) => candidatas.filter((p) => clave(p) === f));
}

// Lo que hace falta de una tarjeta para medir el progreso (srs/db la da completa).
type EstadoTarjeta = { state: number; scheduled_days: number };
// State.Review de ts-fsrs; aquí como número para no importar el planificador.
const REVIEW = 2;

export type Progreso = { total: number; vistas: number; dominadas: number };

export function progresoDe(
  preguntas: Pregunta[],
  tarjetas: ReadonlyMap<string, EstadoTarjeta>,
): Progreso {
  let vistas = 0;
  let dominadas = 0;
  for (const p of preguntas) {
    const t = tarjetas.get(p.id);
    if (!t) continue;
    vistas++;
    if (t.state === REVIEW && t.scheduled_days >= 21) dominadas++;
  }
  return { total: preguntas.length, vistas, dominadas };
}

/** La recomendación: el primer tramo del plan con algo sin ver; undefined si está hecho. */
export function siguienteTramo(
  banco: Pregunta[],
  tarjetas: ReadonlyMap<string, EstadoTarjeta>,
): Tramo | undefined {
  return todosLosTramos().find((t) => {
    const p = progresoDe(preguntasDeTramo(banco, t), tarjetas);
    return p.vistas < p.total;
  });
}

/**
 * Orden de una sesión de tramo: primero lo que aún no has visto, en el orden de
 * aprender; después, lo que ya viste. "Ya viste" no cuenta lo respondido en esta
 * misma sesión, para que el orden no cambie mientras la haces.
 */
export function prioridadTramo(
  preguntas: Pregunta[],
  tarjetas: ReadonlyMap<string, unknown>,
  respondidasEnSesion: string[],
): string[] {
  const enSesion = new Set(respondidasEnSesion);
  return preguntas.filter((p) => !tarjetas.has(p.id) || enSesion.has(p.id)).map((p) => p.id);
}
