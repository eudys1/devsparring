import Link from 'next/link';
import { notFound } from 'next/navigation';
import { estilosBoton } from '@/components/ui/Boton';
import { Ficha } from '@/components/ui/Dato';
import { enLinea, Markdown } from '@/components/ui/Markdown';
import { cargarBanco } from '@/features/preguntas/cargar';
import { ideaEnUnaFrase } from '@/features/preguntas/idea';
import { nombreFamilia } from '@/features/preguntas/nombres';
import { ReportarPregunta } from '@/features/preguntas/ReportarPregunta';
import { CANTIDAD } from '@/features/sesion/cantidad';
import {
  numeroDe,
  preguntasDeTramo,
  progresoDe,
  todosLosTramos,
  tramoDe,
} from '@/features/desde-cero/plan';
import { obtenerTarjetas } from '@/features/srs/db';
import { supabaseServidor, usuarioActual } from '@/lib/supabase/server';
import { empezarTramo } from '../acciones';

export async function generateMetadata({ params }: { params: Promise<{ tramo: string }> }) {
  const { tramo } = await params;
  return { title: tramoDe(tramo)?.titulo ?? 'Desde cero' };
}

// "Aprende": el ejemplo resuelto antes de practicar. Para quien empieza, leer
// primero la respuesta explicada y luego ponerse a prueba tiene evidencia alta
// (ciencia-del-aprendizaje.md, sección 7). La idea va a la vista; la respuesta
// entera se abre, para que la página se pueda recorrer de un vistazo.
export default async function PaginaTramo({
  params,
  searchParams,
}: {
  params: Promise<{ tramo: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ tramo: id }, { error }] = await Promise.all([params, searchParams]);
  const tramo = tramoDe(id);
  if (!tramo) notFound();
  const usuario = (await usuarioActual())!;
  const db = await supabaseServidor();
  const [banco, tarjetas] = await Promise.all([cargarBanco(), obtenerTarjetas(db, usuario.id)]);
  const preguntas = preguntasDeTramo(banco, tramo);
  const progreso = progresoDe(preguntas, tarjetas);
  const numero = numeroDe(tramo);
  const porSesion = Math.min(CANTIDAD[tramo.modo], preguntas.length);

  const ponteAPrueba = (
    <form action={empezarTramo}>
      <input type="hidden" name="tramo" value={tramo.id} />
      <button type="submit" className={estilosBoton('esquina')} data-prueba="probar-tramo">
        Ponte a prueba ({porSesion} preguntas)
      </button>
    </form>
  );

  return (
    <div className="pagina">
      <Link
        href="/desde-cero"
        className="text-[0.8125rem] text-tinta-3 underline decoration-linea-fuerte underline-offset-2 hover:text-tinta"
      >
        ‹ Desde cero
      </Link>
      <p className="rotulo mt-3">
        Tramo {numero} de {todosLosTramos().length}: aprende
      </p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4 border-b border-linea pb-4">
        <div className="min-w-0">
          <h1 className="display text-[2.5rem] text-tinta">{tramo.titulo}</h1>
          <p className="mt-1 text-[0.9375rem] text-tinta-2">{tramo.frase}</p>
          <p className="tabular mt-1 font-mono text-[0.75rem] text-tinta-3">
            {preguntas.length} preguntas, {progreso.vistas} ya respondidas
          </p>
        </div>
        {ponteAPrueba}
      </div>

      {error === 'db' ? (
        <p
          role="alert"
          className="mt-5 rounded-r border border-mal/40 bg-mal-suave px-3 py-2.5 text-[0.9375rem] text-mal"
        >
          No se pudo crear la sesión. Vuelve a intentarlo en un momento.
        </p>
      ) : null}

      <p className="prosa mt-4 text-tinta-2">
        Lee cada pregunta y piensa qué responderías antes de mirar. Luego abre la respuesta: está
        escrita como la contarías en voz alta. No hace falta memorizarla; cuando te pongas a prueba
        verás qué se te ha quedado.
      </p>

      <ol className="mt-6 space-y-3">
        {preguntas.map((p, i) => {
          const vista = tarjetas.has(p.id);
          const familiaNueva = i === 0 || preguntas[i - 1]!.familia !== p.familia;
          return (
            <li key={p.id} id={p.id} className="scroll-mt-6">
              {familiaNueva ? (
                <h2 className="rotulo mb-2 mt-6 first:mt-0">{nombreFamilia(p.familia)}</h2>
              ) : null}
              <article
                className={`tarjeta overflow-hidden border-l-4 ${vista ? 'border-l-ok' : 'border-l-linea'}`}
              >
                <div className="grid grid-cols-[2.25rem_1fr] gap-x-3 px-3 py-3">
                  <span className="tabular pt-0.5 font-mono text-[0.75rem] text-tinta-3">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <span
                        className="text-[1rem] font-medium leading-snug text-tinta"
                        dangerouslySetInnerHTML={{ __html: enLinea(p.texto.es) }}
                      />
                      {vista ? <Ficha tono="ok">Respondida</Ficha> : null}
                    </p>
                    <details className="group mt-2">
                      <summary className="inline-flex min-h-9 cursor-pointer list-none items-center rounded-r px-2 text-[0.875rem] text-punto underline decoration-punto/40 underline-offset-2 hover:decoration-punto marker:content-none -ml-2 [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">Ver la respuesta explicada</span>
                        <span className="hidden group-open:inline">Ocultar la respuesta</span>
                      </summary>
                      <div className="mt-2 space-y-3 border-t border-linea pt-3">
                        <p className="text-[0.9375rem] text-tinta">
                          <span className="rotulo mr-2">La idea</span>
                          <span
                            className="prosa"
                            dangerouslySetInnerHTML={{ __html: enLinea(ideaEnUnaFrase(p)) }}
                          />
                        </p>
                        <Markdown
                          texto={p.respuestaModelo}
                          className="text-[0.9375rem] text-tinta-2"
                        />
                        <ReportarPregunta pregunta={p} donde="desde cero" className="-ml-2" />
                      </div>
                    </details>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-linea pt-6">
        {ponteAPrueba}
        <p className="text-[0.875rem] text-tinta-2">
          Salen primero las que aún no has respondido, en este mismo orden.
        </p>
      </div>
    </div>
  );
}
