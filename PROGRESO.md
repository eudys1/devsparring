# Progreso

Estado de las tareas largas, para retomar sin depender de la conversación.
Se actualiza al cerrar cada paso.

## Hecho el 29-09-2026

Commits de Eudys: `f2e232d` (rediseño, palpa, aviso de preguntas mal, latido),
`cee8ca6` (Tipo test y primera tanda), `01db915` (rúbricas de kata, research,
repaso relámpago).

Tercera tanda (sin commit todavía: lo hace Eudys). Detalle y porqués en
`docs/decisiones.md`, sección "29-09-2026 (tarde)".

- **Tipo test completo:** 178 preguntas con opciones (tandas de 36, 41 y 60).
- **Resúmenes:** 90 preguntas de Explicar con `resumen` para el repaso relámpago.
- **35 preguntas situadas** en vez de "¿Qué es X?", con la versión subida.
- **Pista de IA:** familia "Programar con agentes", 8 preguntas **en borrador**.
- **404 real, SEO y legal:** robots, sitemap, canonical, JSON-LD, imagen para
  compartir, noindex tras la sesión, privacidad y aviso legal.
- **Monaco en local** y **corrección en streaming** (deuda 1, 7 y 9).
- **Catálogo de skills:** el paquete de vídeo duplicado sale a
  `~/.claude/skills-archivo`.

Verificación de esta tanda: `pnpm verify`, `pnpm test:e2e` (con sesión),
`pnpm detector` y palpa. El resultado exacto va en el mensaje de cierre.

## Hecho el 14-10-2026: lista grande de Eudys

Sin commit todavía (lo hace Eudys). Porqués en `docs/decisiones.md`, sección
"14-10-2026". La migración `20261014090000_niveles_stack_latido.sql` ya está en producción:
la aplicó el workflow `migraciones-supabase.yml`, que desde el 14-10-2026 aplica
cada migración nueva con el push a `main`. Las URL de auth de Supabase ya están
puestas en el panel.

1. ~~Espacios y anchos~~: `--ancho-contenido` (88rem) y la clase `.pagina`.
2. ~~Campos con React Aria~~, ver/ocultar contraseña, zod compartido.
3. ~~Entrar y crear cuenta~~ como formularios normales, con recuperar contraseña.
4. ~~"Hoy" pasa a "Inicio"~~; todas las sesiones a medias.
5. ~~Cinco niveles~~.
6. ~~Cuenta~~: carril sin repetir, borrar datos con confirmación, tu stack.
7. ~~Informe~~ al terminar una sesión y la demo.
8. ~~Repaso relámpago~~ con la pregunta en la tarjeta.
9. ~~Katas con solución en código~~ (23, comprobadas por test).
10. ~~Revisión de código~~: 7 preguntas reescritas con uno o dos fallos.
11. ~~Pista .NET~~: 13 preguntas publicadas (C#, ASP.NET Core, EF Core).
12. ~~Animaciones~~: entrada en cascada, barras que crecen, tarjetas que se
    levantan sin prometer clic, flecha que avanza, el acierto que se estampa.

Verificación: `pnpm verify` (246 tests), `pnpm test:e2e` (18, con sesión),
capturas revisadas y palpa (un HIGH falso: la ronda de la portada cambia sola).

## Hecho el 15-10-2026

- **Historial** (`/historial`): cada sesión terminada con su informe, enlazado
  desde el carril, Inicio y el propio informe.
- **Lenguaje llano:** regla en `contenido/esquema.md` (la sigue el barrido) y en
  el prompt de corrección; las 23 explicaciones de kata reescritas.
- **Publicadas** las 8 preguntas de "Programar con agentes".
- **Borrar la cuenta** desde Cuenta, con la función `borrar_mi_cuenta()`
  (migración `20261015090000`, sale con el push).
- **Tipos de Supabase:** el workflow de migraciones los regenera y, desde el 16-12-2026, los commitea directo a main (antes abría una PR)
  si cambian.
- Palpa: icono para la pantalla de inicio, texto de 14 px en móvil, canonical
  en `/entrar`.

## Hecho el 16-10-2026

- **Banco entero en lenguaje llano:** 306 preguntas reescritas (pregunta,
  respuesta, resumen y enunciado del Tipo test) con la regla de
  `contenido/esquema.md`; versión subida en cada una. Sin tocar: la rúbrica
  (la usa la corrección), las opciones del Tipo test, .NET y "Programar con
  agentes" (ya estaban en ese tono), Comportamental (ya conversacional) y la
  familia "En inglés" (responde en inglés a propósito).
- **Arreglado el editor de katas:** la segunda kata enseñaba el código de la
  primera porque Monaco guardaba el código con un nombre de fichero fijo. Ahora
  cada kata de cada sesión tiene el suyo; un e2e lo comprueba y falla sin el
  arreglo.

## Hecho el 16-10-2026 (tarde)

- **Tipos de Supabase en uso:** los clientes son `SupabaseClient<Database>` (tipos
  generados por el workflow); `FilaTarjeta` sale de ellos. Los tipos con uniones
  (modo, nivel, pista) se quedan escritos a mano: la base solo sabe que son texto.
- **Retención deseada** en Cuenta (3 opciones: menos repasos, equilibrado, más
  repasos): `perfiles.retencion` y `repasar(..., retencion)`. Migración
  `20261016090000_retencion.sql`.
- **Modo nuevo "Detecta el fallo"** (séptimo): 21 preguntas con la respuesta de
  un candidato (casi todas con un fallo sutil, cinco correctas) y cuatro opciones
  de qué le dirías. Migración `20261016120000_modo_fallo.sql`.
- **Más contenido:** 9 preguntas de .NET (22 en total) y 6 de CSS (10 en Web),
  todas con la fuente oficial leída el 16-10-2026. El banco llega a 434.
- **e2e** de Revisión, Diseño y STAR enteros hasta el informe, y de Detecta el fallo.
- **Ideas guardadas, sin hacer** (decisión de Eudys del 16-10-2026: no se hacen
  ahora, pero se conservan para valorarlas más adelante): practicar las preguntas
  de tus entrevistas reales (un botón en Entrevistas que monte una sesión con
  ellas) y un simulacro de entrevista (una sesión que mezcla modos, sin decir el
  tema y con reloj). Ver `docs/decisiones.md`, "Ideas en reserva".
- **Descartado por Eudys:** respuesta por voz en Explicar.

## Hecho el 16-12-2026

- **Barrido de diciembre:** falló porque la app de GitHub de Claude ya no estaba
  instalada en el repo (`Claude Code is not installed on this repository`).
  Eudys la reinstaló y relanzó: en verde. El barrido hace un mes hacia atrás, así
  que el tramo 02-11 a 15-11 quedó sin revisar.
- **PR #2 del barrido de noviembre** (2 preguntas de "Programar con agentes")
  traída al árbol, reescrita en lenguaje llano, sin las cifras de un solo informe
  como dato firme, y publicada (la 09 y la 10, con sus fuentes). La PR se cierra.
- **Migraciones rotas por la CLI:** el push del 16-12 falló porque `setup-cli`
  con `latest` instaló la 3.x, que apunta por defecto a la base local
  (`ECONNREFUSED 127.0.0.1:54322`). Ahora el workflow fija la 3.6.0 y pasa
  `--remote` y la contraseña a `repair`, `db push` y `gen types`.
- **Tipos sin PR:** el paso de tipos del workflow commitea a main; la PR #3 salió de la versión anterior y ya está fusionada.
- **Normas nuevas** (`C:\dev\CLAUDE.md`): cambios directo a `main` sin PR, y
  mensajes de commit sin firma.
- **Research de entrevistas con IA** (`docs/research/entrevistas-con-ia-2026.md`):
  qué ha cambiado en 2025-2026, el mercado junior en España y qué implica para la app.
- **Desde cero:** un plan general en cuatro bloques y trece tramos (Aprende y
  Ponte a prueba) con el tramo recomendado abierto, bloque en Inicio y entrada en
  la navegación. Sustituye a las cuatro rutas por perfil, descartadas el mismo día.
  Migración `20261216090000_desde_cero.sql` (`sesiones.familias`): hasta que el
  workflow la aplique tras el push, "Ponte a prueba" falla en producción. Porqués en `docs/decisiones.md`, sección "16-12-2026".
- **44 preguntas junior nuevas** con fuentes oficiales leídas hoy, publicadas
  para que Desde cero funcione: **revisarlas en el diff antes del commit** (o
  usándolas, como las de .NET). Tres preguntas bajan de mid a junior.
- **Quinta vuelta de diseño, sin rebranding:** fuera los tics de IA (versalitas
  monoespaciadas, cadenas con punto medio, "Asalto 0N",
  flechas en cada CTA, "en directo" ficticio, tramos que parecían botones) y
  portada con la sección Desde cero. El movimiento decorativo se queda (hover sin
  cursor de mano) y se suma el despiece del mazo ligado al scroll. Detector sin
  P1, palpa sin HIGH ni MEDIUM. Detalle y fuentes (con los vídeos de Dave
  Parrado) en `docs/diseno.md`, "Quinta vuelta".

## Siguiente paso

- Tras el push: comprobar que el workflow aplicó la migración y hacer el primer
  tramo de punta a punta.
- Ampliar el e2e de Desde cero a ponerse a prueba cuando la migración esté
  en producción (ahora solo lee).
- Más preguntas de base donde los tramos van justos: JavaScript datos y
  asincronía (8), TypeScript (8), React sigue (8).

## Bloqueos (dependen de Eudys)

- **Aviso legal y privacidad:** el contacto es el canal de incidencias del
  repositorio. Decidir si se pone un correo y el nombre completo
  (`TITULAR` en `src/lib/sitio.ts`); para ejercer derechos de datos, un canal
  público no es lo ideal.
- **Revisar las 13 preguntas de .NET** (`contenido/pistas/dotnet/`): entran
  publicadas con fuentes leídas, como decidimos el 14-09; se revisan usándolas.

## Pendiente

- Calibrar FSRS cuando haya unos 1000 repasos (`docs/arquitectura.md`, deuda 2).
- Candidata a Tipo test propuesta y sin respuesta: `js-tipos-coercion-kata-suma`.
- Primer barrido (05-10-2026): PR #1 sin hallazgos y bien argumentada; el run
  salió en rojo solo por pasarse de turnos (50 de 40). Arreglado: tope 80,
  comandos de solo lectura permitidos, acciones a v5, y el barrido pasa a ser
  mensual (día 1) y sin estado: sin hallazgos no hay PR. La PR #1 está cerrada,
  su rama y la etiqueta provisional, borradas.
