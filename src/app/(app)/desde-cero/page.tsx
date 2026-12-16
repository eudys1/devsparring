import { Check } from 'lucide-react';
import Link from 'next/link';
import { estilosBoton } from '@/components/ui/Boton';
import { Progreso } from '@/components/ui/Dato';
import { cargarBanco } from '@/features/preguntas/cargar';
import {
  PLAN,
  numeroDe,
  preguntasDeTramo,
  progresoDe,
  siguienteTramo,
  todosLosTramos,
} from '@/features/desde-cero/plan';
import { obtenerTarjetas } from '@/features/srs/db';
import { supabaseServidor, usuarioActual } from '@/lib/supabase/server';
import { empezarTramo } from './acciones';

export const metadata = { title: 'Desde cero' };

// Un plan, no un menú: tramos numerados en el orden recomendado, agrupados en
// bloques que de verdad significan algo (la base vale para todo; frontend y
// backend se adelantan si una oferta lo pide). El tramo recomendado va abierto
// con sus dos pasos; lo hecho se atenúa con su marca.
export default async function DesdeCero({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const usuario = (await usuarioActual())!;
  const db = await supabaseServidor();
  const [banco, tarjetas] = await Promise.all([cargarBanco(), obtenerTarjetas(db, usuario.id)]);

  const actual = siguienteTramo(banco, tarjetas);
  const progresos = new Map(
    todosLosTramos().map((t) => [t.id, progresoDe(preguntasDeTramo(banco, t), tarjetas)]),
  );
  const hechos = [...progresos.values()].filter((p) => p.total > 0 && p.vistas === p.total);

  return (
    <div className="pagina">
      <p className="rotulo">Por dónde empezar</p>
      <h1 className="display mt-1 text-[2.5rem] text-tinta">Desde cero</h1>
      <p className="prosa mt-2 text-tinta-2">
        Si llevas tiempo sin preparar entrevistas, o programas siempre con IA y se te ha oxidado la
        base, no empieces por el nivel que tienes en el trabajo. Empieza por lo básico y toca un
        poco de todo: una oferta que te interese puede pedir algo que no esperabas.
      </p>

      <ol className="mt-5 grid gap-3 text-[0.9375rem] text-tinta-2 md:grid-cols-3">
        <li className="border-l-2 border-linea-fuerte pl-3">
          <strong className="block text-tinta">Sigue el orden</strong>
          Empieza por La base, que vale para cualquier puesto. Lo recomendado sale abierto abajo.
        </li>
        <li className="border-l-2 border-linea-fuerte pl-3">
          <strong className="block text-tinta">Lee y luego pruébate</strong>
          En cada tramo, primero lees las respuestas explicadas y después haces un tipo test.
        </li>
        <li className="border-l-2 border-linea-fuerte pl-3">
          <strong className="block text-tinta">¿Tienes una oferta?</strong>
          Salta al tramo que pida; los bloques de frontend y backend se pueden adelantar.
        </li>
      </ol>

      {error === 'datos' ? (
        <p
          role="alert"
          className="mt-5 rounded-r border border-aviso/40 bg-aviso-suave px-3 py-2.5 text-[0.9375rem] text-aviso"
        >
          Ese tramo no existe. Elige uno de la lista.
        </p>
      ) : null}

      <p className="tabular mt-6 font-mono text-[0.75rem] text-tinta-3">
        {hechos.length} de {todosLosTramos().length} tramos hechos
      </p>

      {!actual ? (
        <section className="bloque mt-4 py-6 pl-10 pr-6">
          <p className="rotulo">Base hecha</p>
          <p className="mt-1 max-w-[52ch] text-[1.125rem] leading-snug">
            Has pasado por todas las preguntas de base. Ahora sube el listón: en Practicar elige
            nivel junior+ o mid y los modos Explicar, Detecta el fallo o Revisión de código.
          </p>
          <Link href="/practicar" className={`${estilosBoton('esquina', 'grande')} mt-4`}>
            Ir a Practicar
          </Link>
        </section>
      ) : null}

      {PLAN.map((bloque) => (
        <section key={bloque.id} aria-labelledby={`bloque-${bloque.id}`} className="mt-8">
          <div className="border-b border-linea pb-2">
            <h2 id={`bloque-${bloque.id}`} className="display text-[1.5rem] text-tinta">
              {bloque.titulo}
            </h2>
            <p className="text-[0.875rem] text-tinta-2">{bloque.consejo}</p>
          </div>
          <ol className="relative mt-3 space-y-2 before:absolute before:bottom-4 before:left-[1.1875rem] before:top-4 before:w-px before:bg-linea-fuerte">
            {bloque.tramos.map((t) => {
              const p = progresos.get(t.id)!;
              const hecho = p.total > 0 && p.vistas === p.total;
              const esActual = t.id === actual?.id;
              const numero = numeroDe(t);
              return (
                <li
                  key={t.id}
                  className="relative grid grid-cols-[2.5rem_1fr] gap-x-4"
                  aria-current={esActual ? 'step' : undefined}
                >
                  {/* El punto del camino: número, o la marca cuando está hecho. */}
                  <span
                    className={`tabular relative z-10 mt-4 grid h-10 w-10 place-items-center rounded-full border-2 font-mono text-[0.875rem] ${
                      hecho
                        ? 'border-ok bg-ok-suave text-ok'
                        : esActual
                          ? 'border-punto bg-papel-2 text-punto'
                          : 'border-linea-fuerte bg-papel text-tinta-3'
                    }`}
                    aria-hidden
                  >
                    {hecho ? <Check className="h-4 w-4" strokeWidth={2.5} /> : numero}
                  </span>
                  <div
                    className={`min-w-0 ${esActual ? 'tarjeta px-5 py-4' : 'px-1 py-3'} ${
                      hecho ? 'opacity-70' : ''
                    }`}
                  >
                    {esActual ? <p className="rotulo text-punto">Recomendado ahora</p> : null}
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-[1.0625rem] font-semibold text-tinta">
                        <span className="sr-only">Tramo {numero}: </span>
                        <Link
                          href={`/desde-cero/${t.id}`}
                          className="underline decoration-transparent underline-offset-2 hover:decoration-tinta-3"
                        >
                          {t.titulo}
                        </Link>
                        {hecho ? <span className="sr-only"> (hecho)</span> : null}
                      </h3>
                      <span className="tabular font-mono text-[0.75rem] text-tinta-3">
                        {p.vistas}/{p.total} vistas
                      </span>
                    </div>
                    <p className="mt-0.5 text-[0.875rem] text-tinta-2">{t.frase}</p>
                    <div className="mt-2 max-w-[24rem]">
                      <Progreso
                        total={p.total}
                        vistas={p.vistas}
                        dominadas={p.dominadas}
                        etiqueta={t.titulo}
                      />
                    </div>
                    {esActual ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link
                          href={`/desde-cero/${t.id}`}
                          className={estilosBoton('normal')}
                          data-prueba="aprender-tramo"
                        >
                          1. Aprende
                        </Link>
                        <form action={empezarTramo}>
                          <input type="hidden" name="tramo" value={t.id} />
                          <button
                            type="submit"
                            className={estilosBoton('esquina')}
                            data-prueba="probar-tramo"
                          >
                            2. Ponte a prueba
                          </button>
                        </form>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <p className="mt-8 text-[0.875rem] text-tinta-2">
        ¿Ya tienes la base? En{' '}
        <Link
          href="/practicar"
          className="underline decoration-linea-fuerte underline-offset-2 hover:text-tinta"
        >
          Practicar
        </Link>{' '}
        eliges modo, nivel y tema a tu aire.
      </p>
    </div>
  );
}
