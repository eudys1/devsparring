'use client';

// El motor de una sesión: un asalto por pregunta, con reloj, respuesta,
// corrección y nota de repaso. Diseñado como racha: al guardar salta solo al
// siguiente y todo se puede hacer con el teclado. Por eso el cambio de pregunta
// NO se anima: es una acción de teclado que se repite decenas de veces y
// animarla haría la app lenta (docs/diseno.md).
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Atajo, Boton, estilosBoton } from '@/components/ui/Boton';
import { AreaTexto, Casilla } from '@/components/ui/Campo';
import { Ficha, Peso } from '@/components/ui/Dato';
import { enLinea, Markdown } from '@/components/ui/Markdown';
import { pedirCorreccion } from '@/features/correccion/cliente';
import type { Correccion } from '@/features/correccion/esquema-salida';
import { ETIQUETA_TRAMO, type Avance } from '@/features/correccion/parcial';
import { promptParaCopiar } from '@/features/correccion/prompt';
import { Scorecard } from '@/features/correccion/Scorecard';
import { leerClave, leerModelo } from '@/features/cuenta/clave';
import { EditorKata, ResultadoTests, textoResultado } from '@/features/editor/EditorKata';
import type { ResultadoEjecucion } from '@/features/editor/runner/casos';
import type { Modo, Nivel, Pregunta } from '@/features/preguntas/esquema';
import { NOMBRE_MODO, NOMBRE_PISTA, NOMBRE_TIPO } from '@/features/preguntas/nombres';
import { ideaEnUnaFrase } from '@/features/preguntas/idea';
import { ReportarPregunta } from '@/features/preguntas/ReportarPregunta';
import { TarjetaRelampago } from '@/features/preguntas/TarjetaRelampago';
import { construirInforme, notaANum, type NotaNum } from '@/features/sesion/informe';
import { InformeSesion } from '@/features/sesion/InformeSesion';
import { useRelampago, useSinTema } from '@/features/sesion/preferencias';
import { rubricaParaNivel } from '@/features/preguntas/rubrica';
import { TipoTest } from '@/features/preguntas/TipoTest';
import { notaDesdePuntuacion, type Nota } from '@/features/srs/scheduler';
import { cerrarSesion, guardarYRepasar } from './acciones';

type Sesion = { id: string; modo: Modo; nivel: Nivel; idioma: 'es' | 'en' };
type Fase = 'respondiendo' | 'corrigiendo' | 'evaluando' | 'guardando';

const NOTAS: { nota: Nota; texto: string; atajo: string }[] = [
  { nota: 'again', texto: 'Fallé', atajo: '1' },
  { nota: 'hard', texto: 'A medias', atajo: '2' },
  { nota: 'good', texto: 'Bien', atajo: '3' },
  { nota: 'easy', texto: 'Fácil', atajo: '4' },
];

export function Motor({
  sesion,
  preguntas,
  yaRespondidas,
  esDueno,
  demo = false,
}: {
  sesion: Sesion;
  preguntas: Pregunta[];
  yaRespondidas: string[];
  esDueno: boolean;
  // Demo pública: sin cuenta, sin guardar, sin corrección por API.
  demo?: boolean;
}) {
  const router = useRouter();
  const pendientes = useMemo(
    () => preguntas.filter((p) => !yaRespondidas.includes(p.id)),
    [preguntas, yaRespondidas],
  );
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState<Fase>('respondiendo');
  const [respuesta, setRespuesta] = useState('');
  const [correccion, setCorreccion] = useState<{
    c: Correccion;
    modelo: string;
    versionRubrica: number;
  } | null>(null);
  const [tests, setTests] = useState<ResultadoEjecucion | null>(null);
  const [nota, setNota] = useState<Nota | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Lo que se sabe de la corrección mientras llega: la nota sale antes que el resto.
  const [avance, setAvance] = useState<Avance | null>(null);
  const [copiado, setCopiado] = useState(false);
  // Autoevaluación sin IA: marcar qué criterios de la rúbrica has cubierto.
  const [cubiertos, setCubiertos] = useState<number[]>([]);
  // Pistas graduales: cuántos criterios de la rúbrica ha pedido ver antes de
  // responder. Recordar sin ayuda es lo que fija (plan-estudio-y-banco.md).
  const [pistas, setPistas] = useState(0);
  // Sin decir el tema: la pista y el tipo se destapan al responder.
  const sinTema = useSinTema() && !demo;
  // Repaso relámpago: Explicar sin escribir; se gira la tarjeta y se puntúa.
  const relampago = useRelampago();
  // Tipo test: la opción elegida (null mientras no se ha respondido).
  const [elegida, setElegida] = useState<number | null>(null);
  const [segundos, setSegundos] = useState(0);
  // La demo no guarda nada: su informe sale de lo que se va respondiendo aquí.
  const [hechasDemo, setHechasDemo] = useState<
    { id: string; texto: string; pista: Pregunta['pista']; nota: NotaNum; duracionMs: number }[]
  >([]);
  const [finDemo, setFinDemo] = useState(false);
  const inicio = useRef(0);
  const hechas = yaRespondidas.length + indice;
  const total = preguntas.length;
  const pregunta = pendientes[indice];
  const esKata = sesion.modo === 'kata';
  // Explicar: respuesta desarrollada; al terminar se enseña además la repregunta.
  const esVerbal = sesion.modo === 'verbal';
  // Tipo test es el modo flash con opciones, y Detecta el fallo se responde igual
  // (elegir una de cuatro). Una sesión antigua de flash que caiga en una
  // pregunta sin opciones se responde escribiendo, como antes.
  const esTest = (sesion.modo === 'flash' || sesion.modo === 'fallo') && !!pregunta?.test;

  useEffect(() => {
    inicio.current = Date.now();
    const t = setInterval(
      () => setSegundos(Math.floor((Date.now() - inicio.current) / 1000)),
      1000,
    );
    return () => clearInterval(t);
  }, [indice]);

  const puedeCorregir = !demo && (esDueno || !!leerClave());

  const corregir = useCallback(async () => {
    if (!pregunta || fase !== 'respondiendo') return;
    if (!respuesta.trim() && !esKata) return setError('Escribe algo antes de corregir.');
    setError(null);
    setFase('corrigiendo');
    setAvance(null);
    const r = await pedirCorreccion(
      {
        preguntaId: pregunta.id,
        modo: sesion.modo,
        nivel: sesion.nivel,
        idioma: sesion.idioma,
        respuesta,
        resultadoTests: tests ? textoResultado(tests) : undefined,
        modelo: leerModelo(),
        apiKey: leerClave() ?? undefined,
      },
      setAvance,
    );
    setAvance(null);
    if (!r.ok) {
      setError(r.mensaje);
      setFase('respondiendo');
      return;
    }
    setCorreccion({ c: r.correccion, modelo: r.modelo, versionRubrica: r.versionRubrica });
    setNota(notaDesdePuntuacion(r.correccion.puntuacion, tests ? !tests.ok : false));
    setFase('evaluando');
  }, [esKata, fase, pregunta, respuesta, sesion, tests]);

  const autoevaluar = useCallback(() => {
    if (fase !== 'respondiendo') return;
    setError(null);
    setNota(tests ? (tests.ok ? 'good' : 'hard') : null);
    setFase('evaluando');
  }, [fase, tests]);

  const esRelampago = esVerbal && relampago && !demo;
  // Girar es responder: no hay texto, la nota la pones tú por lo que recordabas.
  const girar = useCallback(() => {
    if (fase !== 'respondiendo') return;
    setRespuesta('(repaso relámpago, sin escribir)');
    setNota(null);
    setError(null);
    setFase('evaluando');
  }, [fase]);

  // Elegir es responder: se revela el porqué de las cuatro y la nota de repaso
  // se propone sola (acierto, bien; fallo, fallé). Se puede cambiar.
  const elegir = useCallback(
    (i: number) => {
      const t = pregunta?.test;
      if (!t || fase !== 'respondiendo') return;
      setElegida(i);
      setRespuesta(`${'ABCD'[i]}) ${t.opciones[i]?.texto ?? ''}`);
      setNota(i === t.correcta ? 'good' : 'again');
      setError(null);
      setFase('evaluando');
    },
    [fase, pregunta],
  );

  const copiarPrompt = useCallback(async () => {
    if (!pregunta) return;
    const texto = promptParaCopiar({
      modo: sesion.modo,
      nivel: sesion.nivel,
      idioma: sesion.idioma,
      pregunta: pregunta.texto,
      contexto: pregunta.contexto,
      rubrica: rubricaParaNivel(pregunta, sesion.nivel),
      respuestaModelo: pregunta.respuestaModelo,
      respuesta,
      resultadoTests: tests ? textoResultado(tests) : undefined,
    });
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }, [pregunta, respuesta, sesion, tests]);

  const guardar = useCallback(async () => {
    if (!pregunta || !nota || fase !== 'evaluando') return;
    setFase('guardando');
    const r = demo
      ? { ok: true as const }
      : await guardarYRepasar({
          sesionId: sesion.id,
          preguntaId: pregunta.id,
          preguntaVersion: pregunta.version,
          respuesta,
          resultadoTests: tests ?? undefined,
          correccion: correccion?.c,
          modelo: correccion?.modelo,
          versionRubrica: correccion?.versionRubrica,
          duracionMs: Date.now() - inicio.current,
          nota,
        });
    if (!r.ok) {
      setError('No se pudo guardar. Reintenta.');
      setFase('evaluando');
      return;
    }
    if (demo) {
      setHechasDemo((h) => [
        ...h,
        {
          id: pregunta.id,
          texto: pregunta.test?.enunciado ?? pregunta.texto.es,
          pista: pregunta.pista,
          nota: notaANum(nota),
          duracionMs: Date.now() - inicio.current,
        },
      ]);
    }
    if (indice + 1 >= pendientes.length) {
      if (demo) {
        setFinDemo(true);
        window.scrollTo({ top: 0 });
        return;
      }
      await cerrarSesion(sesion.id);
      router.push(`/practicar/${sesion.id}/informe`);
      router.refresh();
      return;
    }
    setIndice(indice + 1);
    setRespuesta('');
    setCorreccion(null);
    setTests(null);
    setNota(null);
    setCubiertos([]);
    setElegida(null);
    setPistas(0);
    setError(null);
    setSegundos(0);
    setFase('respondiendo');
  }, [
    correccion,
    demo,
    fase,
    indice,
    nota,
    pendientes.length,
    pregunta,
    respuesta,
    router,
    sesion.id,
    tests,
  ]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const destino = e.target as HTMLElement | null;
      const enCampo =
        destino?.tagName === 'TEXTAREA' ||
        destino?.tagName === 'INPUT' ||
        !!destino?.closest('.monaco-editor');
      if (esRelampago && fase === 'respondiendo' && !enCampo && e.key === ' ') {
        e.preventDefault();
        girar();
        return;
      }
      if (esTest && fase === 'respondiendo' && !enCampo && !e.ctrlKey && !e.metaKey) {
        const i =
          ['1', '2', '3', '4'].indexOf(e.key) >= 0
            ? ['1', '2', '3', '4'].indexOf(e.key)
            : ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
        if (i >= 0) {
          e.preventDefault();
          elegir(i);
          return;
        }
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && fase === 'respondiendo' && !esKata) {
        e.preventDefault();
        void (puedeCorregir ? corregir() : autoevaluar());
      }
      if (fase === 'evaluando' && !enCampo) {
        const n = NOTAS.find((x) => x.atajo === e.key);
        if (n) setNota(n.nota);
        if (e.key === 'Enter') void guardar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    autoevaluar,
    corregir,
    elegir,
    esKata,
    esRelampago,
    esTest,
    fase,
    girar,
    guardar,
    puedeCorregir,
  ]);

  if (demo && finDemo) {
    const informe = construirInforme(
      hechasDemo.map((h) => ({
        preguntaId: h.id,
        pista: h.pista,
        nota: h.nota,
        duracionMs: h.duracionMs,
      })),
      sesion.nivel,
    );
    return (
      <InformeSesion
        informe={informe}
        filas={hechasDemo}
        nivel={sesion.nivel}
        titulo="Así te ha ido en la demo"
        conEnlaces={false}
        acciones={
          <>
            <Link href="/entrar?modo=registro" className={estilosBoton('esquina')}>
              Crear cuenta y guardar el progreso
            </Link>
            <Link href="/" className={estilosBoton('normal')}>
              Volver a la portada
            </Link>
          </>
        }
      />
    );
  }

  if (!pregunta) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <p className="rotulo">Fin de la sesión</p>
        <h1 className="display mt-2 text-[2.5rem] text-tinta">No quedan asaltos</h1>
        <p className="mt-2 text-tinta-2">Has respondido todas las preguntas de esta sesión.</p>
        <Link
          href={demo ? '/' : `/practicar/${sesion.id}/informe`}
          className={`${estilosBoton('esquina')} mt-5`}
        >
          {demo ? 'Volver a la portada' : 'Ver el informe'}
        </Link>
      </div>
    );
  }

  const rubrica = rubricaParaNivel(pregunta, sesion.nivel);
  // Al marcar criterios, la nota de repaso se propone sola: nada, fallé; menos
  // de la mitad, a medias; casi todo, bien; todo, fácil. Se puede cambiar.
  const marcar = (i: number) => {
    const nuevos = cubiertos.includes(i) ? cubiertos.filter((x) => x !== i) : [...cubiertos, i];
    setCubiertos(nuevos);
    const r = nuevos.length / rubrica.length;
    setNota(nuevos.length === 0 ? 'again' : r < 0.5 ? 'hard' : r < 1 ? 'good' : 'easy');
  };
  // La repregunta del modo en voz alta: lo primero que solo se le exige al
  // senior, que es justo donde un entrevistador aprieta cuando bordeas la respuesta.
  const repregunta = esVerbal
    ? rubricaParaNivel(pregunta, 'senior').find(
        (c) => !rubricaParaNivel(pregunta, 'junior').includes(c),
      )
    : undefined;
  const tiempoLimite = pregunta.kata ? pregunta.kata.tiempoMin * 60 : null;
  const restante = tiempoLimite !== null ? tiempoLimite - segundos : null;
  const evaluando = fase === 'evaluando' || fase === 'guardando';
  const autoevaluacion = evaluando && !correccion && !esTest && !esRelampago;

  return (
    <div className="pagina">
      {/*
        Marcador del asalto: el número y el reloj mandan, como en la pantalla de
        una retransmisión. Va del color del modo, así sabes en qué modo estás
        sin leer, y separa "estoy en una sesión" de "estoy mirando la app".
      */}
      <section
        aria-label="Marcador del asalto"
        className={`m-${sesion.modo} overflow-hidden rounded-r2 border-2 border-ink bg-[var(--c)] text-sobre-modo shadow-[4px_4px_0_var(--ink)]`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5 md:px-5">
          <div className="flex items-baseline gap-4">
            <span className="tabular cartel text-[2.25rem] leading-none">
              R{hechas + 1}
              <span className="text-[1.125rem]">/{total}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="rounded-[8px] border-2 border-sobre-modo bg-white px-2 py-0.5 text-[0.8125rem] font-semibold">
                {NOMBRE_MODO[sesion.modo].nombre}
                {esRelampago ? ' · relámpago' : ''}
              </span>
              <span className="[--tinta-2:var(--sobre-modo)] [--linea:color-mix(in_oklab,var(--sobre-modo)_25%,transparent)]">
                <Peso nivel={sesion.nivel} />
              </span>
            </span>
          </div>
          <span
            className={`tabular font-mono text-[1.75rem] leading-none ${
              restante !== null && restante < 0
                ? 'rounded-[6px] bg-white px-1.5 text-sobre-modo-mal'
                : restante !== null && restante < 120
                  ? 'rounded-[6px] bg-white px-1.5 text-sobre-modo-aviso'
                  : ''
            }`}
          >
            {restante !== null ? formatear(restante) : formatear(segundos)}
          </span>
        </div>
        {/* Cada asalto de la sesión: hecho, en curso o pendiente */}
        <ol
          className="flex gap-0.5 px-4 pb-3 md:px-5"
          aria-label={`Asalto ${hechas + 1} de ${total}`}
        >
          {Array.from({ length: total }, (_, i) => {
            const estado = i < hechas ? 'hecho' : i === hechas ? 'actual' : 'pendiente';
            return (
              <li
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  estado === 'actual'
                    ? 'bg-sobre-modo'
                    : estado === 'hecho'
                      ? 'bg-sobre-modo/45'
                      : 'bg-sobre-modo/15'
                }`}
              />
            );
          })}
        </ol>
      </section>
      <p className="mt-2 flex items-center justify-between gap-3 text-[0.875rem] text-tinta-3">
        <span>
          {demo ? 'Demo: no se guarda nada.' : 'Cada asalto se guarda al pasar al siguiente.'}
        </span>
        <Link
          href={demo ? '/' : '/inicio'}
          className="underline decoration-linea-fuerte underline-offset-2 hover:text-tinta"
        >
          {demo ? 'Salir de la demo' : 'Salir y seguir luego'}
        </Link>
      </p>

      <div
        className={`mt-6 grid gap-6 ${esKata ? 'xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]' : 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]'}`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {sinTema && !evaluando ? (
              <Ficha>Tema sin desvelar</Ficha>
            ) : (
              <>
                <Ficha>{NOMBRE_PISTA[pregunta.pista]}</Ficha>
                <Ficha>{NOMBRE_TIPO[pregunta.tipo]}</Ficha>
              </>
            )}
            {pregunta.frecuencia === 'alta' ? <Ficha tono="esquina">Cae mucho</Ficha> : null}
            <ReportarPregunta
              pregunta={pregunta}
              donde={demo ? 'la demo' : `una sesión de ${NOMBRE_MODO[sesion.modo].nombre}`}
              className="ml-auto"
            />
          </div>
          {/* En Tipo test manda la pregunta concreta a la que responden las
              opciones; la original, si pide más cosas, va debajo. */}
          {!esRelampago ? (
            <>
              <h1
                className="prosa mt-3 text-[1.375rem] font-semibold leading-snug text-tinta md:text-[1.625rem]"
                dangerouslySetInnerHTML={{
                  __html: enLinea(
                    esTest && pregunta.test?.enunciado
                      ? pregunta.test.enunciado
                      : sesion.idioma === 'en'
                        ? pregunta.texto.en
                        : pregunta.texto.es,
                  ),
                }}
              />
              <p
                className="prosa mt-1.5 text-[0.875rem] text-tinta-3"
                dangerouslySetInnerHTML={{
                  __html: enLinea(
                    esTest && pregunta.test?.enunciado
                      ? `De la pregunta: ${pregunta.texto.es}`
                      : sesion.idioma === 'en'
                        ? `En español: ${pregunta.texto.es}`
                        : `En inglés: ${pregunta.texto.en}`,
                  ),
                }}
              />
            </>
          ) : null}
          {pregunta.contexto ? (
            <Markdown texto={pregunta.contexto} className="mt-4 text-[0.9375rem]" />
          ) : null}

          <div className="mt-5">
            {esTest && pregunta.test ? (
              <TipoTest test={pregunta.test} elegida={elegida} onElegir={elegir} />
            ) : esRelampago ? (
              <TarjetaRelampago
                pregunta={sesion.idioma === 'en' ? pregunta.texto.en : pregunta.texto.es}
                otraLengua={
                  sesion.idioma === 'en'
                    ? `En español: ${pregunta.texto.es}`
                    : `En inglés: ${pregunta.texto.en}`
                }
                idea={ideaEnUnaFrase(pregunta)}
                girada={evaluando}
                onGirar={girar}
              />
            ) : esKata && pregunta.kata ? (
              <EditorKata
                key={pregunta.id}
                fichero={`${sesion.id}-${pregunta.id}`}
                codigoInicial={pregunta.kata.codigoInicial}
                funcion={pregunta.kata.funcion}
                casos={pregunta.kata.casos}
                congelarAleatorio={pregunta.kata.congelarAleatorio}
                onCambio={setRespuesta}
                onResultado={setTests}
                deshabilitado={fase !== 'respondiendo'}
              />
            ) : (
              <AreaTexto
                etiqueta={esVerbal ? 'Tu explicación' : 'Tu respuesta'}
                claseCaja={esVerbal ? 'min-h-64' : 'min-h-48'}
                placeholder={
                  esVerbal
                    ? 'Desarróllala como se la contarías al entrevistador: qué, por qué y qué pasaría si…'
                    : 'Escribe tu respuesta…'
                }
                valor={respuesta}
                onCambio={setRespuesta}
                deshabilitado={fase !== 'respondiendo'}
                autoFocus
              />
            )}
            {esKata ? (
              <p className="mt-2 text-[0.8125rem] text-tinta-3">
                Se corrige solo el código: nombres, casos borde, complejidad. No hace falta explicar
                nada. La corrección con IA orienta y puede equivocarse.
              </p>
            ) : null}
          </div>

          {tests ? (
            <div className="mt-3">
              <ResultadoTests r={tests} />
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-r border border-mal/40 bg-mal-suave px-3 py-2 text-[0.875rem] text-mal"
            >
              {error}
            </p>
          ) : null}

          {evaluando && (esTest || esRelampago) ? (
            <details className="group tarjeta mt-5 px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[0.875rem] font-medium text-tinta-2 transition-colors duration-[160ms] ease-salida marker:content-none hover:text-tinta">
                Ver la respuesta completa
                <ChevronDown
                  className="h-4 w-4 transition-transform duration-[160ms] ease-salida group-open:rotate-180"
                  strokeWidth={2}
                  aria-hidden
                />
              </summary>
              <Markdown
                texto={pregunta.respuestaModelo}
                className="mt-2 text-[0.9375rem] text-tinta-2"
              />
            </details>
          ) : null}

          {evaluando && !esTest && !esRelampago ? (
            <section className="tarjeta mt-5 grid grid-cols-[6px_1fr] overflow-hidden">
              <span className="bg-punto" aria-hidden />
              <div className="px-4 py-3.5">
                <h2 className="rotulo">
                  {esKata && pregunta.kata?.solucion
                    ? 'Una solución que aprueba'
                    : 'La respuesta que aprueba'}
                </h2>
                {esKata && pregunta.kata?.solucion ? (
                  <>
                    <Markdown
                      texto={`\`\`\`ts\n${pregunta.kata.solucion}\`\`\``}
                      className="mt-2 text-[0.875rem]"
                    />
                    <h3 className="rotulo mt-4">Por qué así</h3>
                  </>
                ) : null}
                <Markdown
                  texto={pregunta.respuestaModelo}
                  className="mt-2 text-[0.9375rem] text-tinta-2"
                />
                {repregunta ? (
                  <div className="mt-4 border-t border-linea pt-3">
                    <h2 className="rotulo text-punto">Te repreguntarían</h2>
                    <p
                      className="prosa mt-1.5 text-[0.9375rem] text-tinta"
                      dangerouslySetInnerHTML={{ __html: enLinea(repregunta) }}
                    />
                    <p className="mt-1 text-[0.8125rem] text-tinta-3">
                      Es lo que te preguntaría un entrevistador senior a continuación. Piénsala
                      antes de puntuarte.
                    </p>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {!evaluando && !esTest && !esRelampago ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {puedeCorregir ? (
                <Boton
                  variante="esquina"
                  data-prueba="corregir"
                  onClick={() => void corregir()}
                  disabled={fase === 'corrigiendo'}
                  atajo={esKata ? undefined : 'Ctrl+↵'}
                >
                  {fase === 'corrigiendo' ? 'Corrigiendo…' : 'Corregir con IA'}
                </Boton>
              ) : (
                <Boton
                  variante="esquina"
                  data-prueba="autoevaluar"
                  onClick={autoevaluar}
                  atajo={esKata ? undefined : 'Ctrl+↵'}
                >
                  Ver la respuesta que aprueba
                </Boton>
              )}
              <Boton variante="normal" data-prueba="copiar" onClick={() => void copiarPrompt()}>
                {copiado ? 'Copiado' : 'Copiar para corregir fuera'}
              </Boton>
              {puedeCorregir ? (
                <Boton variante="sutil" onClick={autoevaluar}>
                  Sin IA
                </Boton>
              ) : null}
              {fase === 'corrigiendo' ? (
                <p
                  className="w-full text-[0.875rem] text-tinta-2"
                  aria-live="polite"
                  data-prueba="avance-correccion"
                >
                  {avance?.puntuacion !== undefined ? (
                    <strong className="tabular-nums text-tinta">
                      Nota provisional {avance.puntuacion}/10 ·{' '}
                    </strong>
                  ) : null}
                  {ETIQUETA_TRAMO[avance?.tramo ?? 'empezando']}…
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section
            className={`tarjeta px-4 py-3.5 ${autoevaluacion ? 'border-punto/50' : ''} ${esTest || esRelampago ? 'hidden' : ''}`}
          >
            <h2 className="rotulo">
              {autoevaluacion
                ? 'Marca lo que has cubierto'
                : evaluando
                  ? `Qué te van a exigir de ${sesion.nivel}`
                  : 'Pistas'}
            </h2>
            {!evaluando ? (
              <p className="mt-0.5 text-[0.8125rem] text-tinta-3">
                {pistas === 0
                  ? `Intenta responder sin ellas: recordar cuesta y es lo que fija. Cada pista es uno de los ${rubrica.length} criterios que se exigen de ${sesion.nivel}.`
                  : `Llevas ${pistas} de ${rubrica.length}. Al corregir las verás todas.`}
              </p>
            ) : null}
            {autoevaluacion ? (
              <p className="mt-0.5 text-[0.8125rem] text-tinta-3">
                Compara con la respuesta que aprueba y sé honesto: de esto sale la nota de repaso.
              </p>
            ) : null}
            <ol className="mt-2.5 space-y-2">
              {(evaluando ? rubrica : rubrica.slice(0, pistas)).map((c, i) =>
                autoevaluacion ? (
                  <li key={i}>
                    <Casilla
                      className="text-[0.875rem]"
                      marcada={cubiertos.includes(i)}
                      onCambio={() => marcar(i)}
                    >
                      <span className="prosa" dangerouslySetInnerHTML={{ __html: enLinea(c) }} />
                    </Casilla>
                  </li>
                ) : (
                  <li
                    key={i}
                    className="grid grid-cols-[1.25rem_1fr] gap-1 text-[0.875rem] leading-snug text-tinta-2"
                  >
                    <span className="tabular font-mono text-[0.75rem] text-tinta-3">{i + 1}.</span>
                    <span className="prosa" dangerouslySetInnerHTML={{ __html: enLinea(c) }} />
                  </li>
                ),
              )}
            </ol>
            {!evaluando && pistas < rubrica.length ? (
              <Boton
                variante="normal"
                tamano="pequeno"
                data-prueba="pista"
                className="mt-3"
                onClick={() => setPistas(pistas + 1)}
              >
                {pistas === 0 ? 'Ver una pista' : 'Otra pista'}
              </Boton>
            ) : null}
            {autoevaluacion ? (
              <p className="tabular mt-2.5 border-t border-linea pt-2 font-mono text-[0.75rem] text-tinta-3">
                {cubiertos.length} de {rubrica.length} criterios
              </p>
            ) : null}
          </section>

          {evaluando ? (
            <>
              {correccion ? <Scorecard c={correccion.c} modelo={correccion.modelo} /> : null}

              <section className="tarjeta px-4 py-3.5">
                <h2 className="text-[0.875rem] font-semibold text-tinta">
                  ¿Cómo ha ido? Decides cuándo vuelve
                </h2>
                <p className="mt-0.5 text-[0.8125rem] text-tinta-3">
                  {esRelampago
                    ? 'Sin escribir: puntúate por lo que recordabas antes de girar. Si no te salía, "fallé" y vuelve pronto.'
                    : esTest
                      ? elegida === pregunta.test?.correcta
                        ? 'Acertaste: propongo "bien". Si fue a suerte, cámbialo a "a medias".'
                        : 'Fallaste: propongo "fallé", así vuelve pronto.'
                      : correccion
                        ? `La IA propone "${NOTAS.find((n) => n.nota === nota)?.texto.toLowerCase()}". Cámbialo si no estás de acuerdo.`
                        : cubiertos.length
                          ? `Con ${cubiertos.length} de ${rubrica.length} criterios, propongo "${NOTAS.find((n) => n.nota === nota)?.texto.toLowerCase()}". Cámbialo si no estás de acuerdo.`
                          : 'Marca arriba los criterios que has cubierto, o elige directamente.'}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {NOTAS.map((n) => (
                    <button
                      key={n.nota}
                      type="button"
                      onClick={() => setNota(n.nota)}
                      aria-pressed={nota === n.nota}
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-r border text-[0.875rem] transition-[transform,background-color,border-color,color] duration-[140ms] ease-salida active:scale-[0.97] ${
                        nota === n.nota
                          ? 'border-esquina bg-esquina text-esquina-tinta'
                          : 'border-linea-fuerte text-tinta-2 hover:border-tinta-3 hover:text-tinta'
                      }`}
                    >
                      <span className="font-mono text-[0.6875rem] opacity-70">{n.atajo}</span>
                      {n.texto}
                    </button>
                  ))}
                </div>
                <Boton
                  variante="esquina"
                  data-prueba="siguiente"
                  className="mt-3 w-full"
                  onClick={() => void guardar()}
                  disabled={!nota || fase === 'guardando'}
                >
                  {fase === 'guardando'
                    ? 'Guardando…'
                    : indice + 1 >= pendientes.length
                      ? 'Terminar sesión'
                      : 'Siguiente asalto'}
                  <Atajo>↵</Atajo>
                </Boton>
              </section>
            </>
          ) : null}

          <details className="group tarjeta px-4 py-2.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[0.8125rem] text-tinta-2 transition-colors duration-[160ms] ease-salida marker:content-none hover:text-tinta">
              De dónde sale esta pregunta
              <ChevronDown
                className="h-4 w-4 transition-transform duration-[160ms] ease-salida group-open:rotate-180"
                strokeWidth={2}
                aria-hidden
              />
            </summary>
            <ul className="mt-2 space-y-1 text-[0.75rem] text-tinta-3">
              <li>
                Origen: {pregunta.origen.replace('-', ' ')}. Versión {pregunta.version}.
              </li>
              {pregunta.fuentes.map((f) => (
                <li key={f.url}>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-linea-fuerte underline-offset-2 hover:text-tinta"
                  >
                    {new URL(f.url).hostname}
                  </a>{' '}
                  · {f.fecha} · {f.tipo === 'leida' ? 'leída' : 'resumen'}
                </li>
              ))}
            </ul>
          </details>
        </aside>
      </div>
    </div>
  );
}

function formatear(s: number): string {
  const neg = s < 0;
  const a = Math.abs(s);
  return `${neg ? '-' : ''}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
}
