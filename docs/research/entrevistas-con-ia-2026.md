# Entrevistas técnicas con IA de por medio (diciembre de 2026)

Research para Devsparring, hecho el 16-12-2026 a petición de Eudys: "¿siguen siendo
iguales las entrevistas con todo esto de la IA?" y "estoy muy verde, ¿por dónde
empiezo?". Amplía `formatos-y-procesos.md` (14-09-2026), que no cubría lo que ha
pasado desde entonces.

Regla de siempre: cada afirmación con su fuente y la fecha en que se leyó. Se
marca **(leída)** si se leyó la página y **(resumen)** si solo se vio el resumen
del buscador. Casi todo lo que hay sobre formatos con IA viene de empresas que
venden preparación o herramientas de entrevista: se dice en cada caso, porque
tienen interés en que parezca que todo ha cambiado.

## La respuesta corta

1. **Lo de siempre sigue ahí.** La mayoría de empresas siguen haciendo la
   entrevista clásica: preguntas técnicas, ejercicio de código y entrevista de
   encaje. En las grandes de EE. UU. casi nada ha cambiado todavía; las que se
   mueven son las pequeñas.
2. **Aparece una ronda nueva con IA permitida**, sobre todo en empresas grandes
   de EE. UU. y Australia (Meta, Google en pruebas, Canva, Amazon según algunas
   fuentes). Lo que puntúa no es pedirle código a la IA, sino entender lo que
   devuelve, revisarlo, encontrar sus fallos y explicar las decisiones.
3. **Por defecto, la IA sigue prohibida** salvo que la empresa diga lo contrario.
   Y vuelven las rondas presenciales para cortar las trampas con IA.
4. **En España, el junior lo tiene más difícil que nunca**: solo el 4,4 % de las
   ofertas son para junior y casi la mitad de empresas consultadas han rehecho
   sus pruebas técnicas por la IA.
5. **Programar con IA sin entender lo que sale te deja peor preparado**, y hay
   un experimento controlado que lo mide. La buena noticia del mismo estudio:
   usarla para preguntar y entender no tiene ese coste.

Para Devsparring la conclusión es clara: los fundamentos se siguen preguntando
(y se preguntan más en persona), y las habilidades que suben son leer, revisar,
depurar y explicar código. Las dos cosas se entrenan aquí.

## 1. Qué empresas dejan usar IA y cómo es esa ronda

**Meta.** Desde octubre de 2025 prueba una ronda de código con IA que sustituye
a una de las dos rondas de código del onsite; la otra sigue siendo algorítmica y
sin IA. Dura 60 minutos, en CoderPad, con un proyecto de varios ficheros y un
asistente integrado (se puede elegir modelo) que contesta en un chat pero no
edita los ficheros. Lo describe un ex-ingeniero de Meta en interviewing.io, que
vende práctica de entrevistas; según él, los materiales oficiales de Meta dicen
que usar la IA es opcional. Fuente:
[interviewing.io](https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples)
(leída el 16-12-2026, sin fecha de publicación). La página de preparación de
Meta ([metacareers.com/swe-prep-onsite](https://www.metacareers.com/swe-prep-onsite),
leída el 16-12-2026) no describe esa ronda: remite a una guía en PDF que no se
leyó. Según LeadDev, una manager de Meta contó en una conferencia que los
criterios no cambiaron (explorar el problema, programar, validar y comunicar):
cambia cómo se evalúan y el tamaño del problema, que pasa a ser un código entero
([LeadDev, 06-05-2026](https://leaddev.com/hiring/think-the-technical-interview-is-dead-think-again),
leída el 16-12-2026).

**Google.** Prueba un formato en el que el candidato usa Gemini en la ronda de
código, para puestos junior y mid de algunos equipos de EE. UU., y una ronda de
"comprensión de código": leer, depurar y mejorar un código que ya existe. Todo
de segunda mano (Business Insider sobre documentos internos); Google no ha
publicado nada para candidatos. Fuente: guía de Aced reimpresa por la
Universidad Northeastern,
[13-05-2026](https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/)
(leída el 16-12-2026).

**Canva** (la más clara, porque lo publica ella). Desde junio de 2025 espera que
los candidatos de backend, frontend y machine learning usen Copilot, Cursor o
Claude en la entrevista técnica. Cambiaron las preguntas porque la IA resolvía
las de siempre en segundos: ahora son más grandes y ambiguas. Evalúan cinco
cosas: saber cuándo usar la IA, trocear requisitos ambiguos, decidir bien,
encontrar y arreglar fallos en el código generado y que el resultado aguante en
producción. Los mejores candidatos preguntaban antes de construir, daban a la IA
tareas acotadas y revisaban lo que salía. Fuente:
[Canva Engineering, 11-06-2025](https://www.canva.dev/blog/engineering/yes-you-can-use-ai-in-our-interviews/)
(leída el 16-12-2026).

**Lista con fuentes de noviembre de 2026** (la publica una empresa que vende una
herramienta de entrevistas, lo dice ella misma): permiten IA en alguna ronda
Canva, Google (piloto), Datadog (algunos puestos, avisando), Jane Street
(pruebas en rondas de campus) y Meta. Por defecto no: Amazon, Anthropic,
Microsoft y LinkedIn, salvo que lo digan. Insiste en que **la regla general es
no**, y en que "permitido" puede significar tres cosas distintas. Fuente:
[DEV Community, 25-11-2026](https://dev.to/extrabrain/which-companies-allow-ai-in-coding-interviews-a-sourced-list-november-2026-432l)
(leída el 16-12-2026). Interview Cake (curso de pago) contradice en Amazon:
dice que anunció pruebas con asistente de IA en enero de 2026
([actualizada el 05-12-2026](https://www.interviewcake.com/ai-assisted-coding-interview),
leída el 16-12-2026). Ese dato queda **sin confirmar**.

**Qué se evalúa en esas rondas**, según Interview Cake: plantear el problema,
entender el código, verificar y probar, hacerse cargo del resultado, usar bien
la IA, y la calidad de código y la comunicación de siempre. Cómo redactas el
prompt no puntúa (misma fuente).

## 2. Las trampas con IA y la vuelta a lo presencial

- Google, Cisco y McKinsey han vuelto a poner al menos una ronda en persona por
  las trampas con IA en las entrevistas en remoto. La noticia es de agosto de
  2025 (Axios bloqueó la lectura: 403). Resumen de un blog de preparación que
  cita una encuesta de Gartner: alrededor del 72 % de los responsables de
  selección hacen ya alguna entrevista en persona por el fraude, y CodeSignal
  pasó de detectar intentos de trampa en el 16 % de las pruebas en 2024 al 35 %
  en 2025. Fuente:
  [techinterview.org, 06-08-2026](https://www.techinterview.org/post/3233477250/onsite-interviews-back-2026-remote-screening-broke/)
  (leída el 16-12-2026; el blog no enlaza a las fuentes primarias de esas cifras,
  así que se toman como orientación).
- HackerRank (que vende software de selección) defiende que la respuesta no es
  prohibir más, sino preguntar lo que no se puede fingir: en su hackatón de
  12.885 desarrolladores, los que puntuaron alto sabían explicar y defender las
  decisiones de su propio código, y los flojos tenían un código parecido pero no
  sabían defenderlo. Fuente:
  [HackerRank, 10-06-2026](https://www.hackerrank.com/blog/the-new-cheating-problem-and-why-the-answer-isnt-a-stricter-test/)
  (leída el 16-12-2026).

Lo que importa para prepararse: **en la ronda presencial se comprueban los
fundamentos sin ayuda**. Justo lo que se pierde programando siempre con IA.

## 3. El cambio va despacio, y más en las grandes

- En una encuesta de interviewing.io citada por LeadDev, el 67 % de los
  entrevistadores de startups dicen que la IA ha cambiado su proceso; en las
  FAANG, el 0 %, y ninguno de los 52 entrevistadores de esas empresas ha dejado
  las preguntas de algoritmos. Casi todas siguen con preguntas tipo LeetCode y
  muchas con pruebas para casa. Fuente: [LeadDev, 06-05-2026](https://leaddev.com/hiring/think-the-technical-interview-is-dead-think-again)
  (leída el 16-12-2026).
- Un estudio de Cornell y Fujitsu Research (16 ingenieros, 12 entrevistas
  simuladas con IA) encontró que candidatos y entrevistadores no coinciden en
  qué es usar bien la IA: algunos candidatos buscaban ir rápido, y los
  evaluadores valoraban entender y explicar el código (misma fuente; el estudio
  no se leyó).
- La encuesta de CoderPad 2026 (650 personas; la publica una empresa de pruebas
  técnicas): los responsables de selección están divididos entre prohibir la IA,
  permitirla con límites o decidir caso a caso. Lo que más valoran cuando se
  permite: depurar código generado, explicar decisiones y diseño, e iterar sobre
  lo que devuelve la IA. Fuente:
  [CoderPad, 11-03-2026](https://coderpad.io/blog/hiring-developers/new-research-the-2026-state-of-tech-hiring-what-ai-means-for-developers-and-hiring-teams/)
  (leída el 16-12-2026).

## 4. España

- **Manfred, Tech Career Report 2026** (127.665 profesionales y 167.645 ofertas
  entre el 12-10-2025 y el 11-10-2026): solo el 4,4 % de las vacantes son para
  junior, aunque uno de cada cinco profesionales tiene menos de dos años de
  experiencia. Las ofertas que aceptan menos de dos años bajaron del 7,8 % en
  2022 al 0,5 % en 2026, y las que piden cinco o más subieron del 24 % al 60 %.
  **De 13 empresas entrevistadas, seis han rehecho sus pruebas técnicas por la
  IA.** El 98 % de los encuestados usa IA cada día y solo el 21 % usa el código
  generado sin tocarlo. Fuente: Europa Press en
  [Demócrata, 19-11-2026](https://www.democrata.es/economia/solo-4-de-cada-100-vacantes-tecnologicas-en-espana-apuestan-por-talento-junior-segun-manfred/)
  (leída el 16-12-2026; el informe original no se leyó).
- **DigitalES** (con datos de InfoJobs, entre otros): las ofertas de programador
  junior bajaron un 33 % en un año y las de senior subieron un 13 %. Las que piden
  saber usar herramientas de IA subieron un 64 %. El 41 % de las ofertas pide
  competencias personales (comunicación, organización, análisis de problemas),
  frente al 34 % de 2024. Fuente:
  [DPL News, 03-06-2026](https://dplnews.com/espana-la-ia-transforma-el-acceso-al-empleo-tecnologico-las-ofertas-para-programadores-junior-caen-un-33-mientras-los-perfiles-senior-crecen-un-13/)
  (leída el 16-12-2026).
- El proceso típico en España sigue siendo cribado con RRHH, prueba técnica
  (live coding o para casa, de dos a cuatro horas) y entrevista final técnica y
  de encaje. Resumen de blogs de selección, sin datos sólidos de 2026: JOIN
  ([guía de fullstack junior](https://join.com/es/guias-de-puesto/desarrollador-fullstack-junior))
  y JobRise ([guía de entrevista técnica 2026](https://jobrise.io/es/blog/entrevista-tecnica-developer-como-aprobar-2026/)),
  ambos (resumen) el 16-12-2026. Sigue sin haber estudios con datos de cómo
  entrevistan las empresas españolas (ya estaba en `formatos-y-procesos.md`).

## 5. Programar con IA y aprender: lo que dice un experimento

Anthropic hizo un ensayo controlado con 52 ingenieros, casi todos junior, que
aprendían una librería de Python que no conocían. Los que tenían asistente
acabaron unos dos minutos antes (diferencia no significativa) y **sacaron un 50 %
en el examen posterior, frente al 67 % de los que programaron a mano**. La mayor
diferencia, en depuración. Lo interesante es el cómo: los que delegaban el código
o la depuración en la IA bajaron de un 40 %, y los que la usaban para preguntar
conceptos y resolvían los errores por su cuenta superaron el 65 %. Los autores
avisan de que la muestra es pequeña y el examen era inmediato. Fuente:
[Anthropic, 29-01-2026](https://www.anthropic.com/research/AI-assistance-coding-skills)
(leída el 16-12-2026).

Encaja con lo que siente Eudys: la IA no te quita lo que sabes, pero si siempre
le das el trabajo de pensar, eso no se fija.

## 6. Qué cambia en Devsparring por esto

- **Empezar desde cero tiene que ser un camino, no un menú.** Para quien está
  verde, la evidencia de `ciencia-del-aprendizaje.md` (sección 7) es alta: primero
  un ejemplo resuelto, luego practicar, y retirar la ayuda conforme domina
  (fading; el efecto se invierte con la pericia). Hoy la app abre con un menú de
  siete modos y cinco niveles, que es justo lo que pierde a alguien verde. Se
  añaden **rutas por perfil** (frontend con React, fullstack con Node, fullstack
  con .NET, backend con .NET) con **tramos ordenados de lo básico a lo demás**, y
  cada tramo se hace en dos pasos: **aprende** (lees la pregunta y su respuesta
  explicada) y **ponte a prueba** (Tipo test de ese tramo), y la repetición
  espaciada hace el resto. La app sigue siendo genérica: la ruta se elige.
- **Más preguntas de base.** El banco tiene 436 preguntas, pero el nivel junior
  está flaco justo donde empieza una ruta: React tenía cero preguntas de
  componentes, props, JSX o listas; HTML no tenía familia; Node, SQL y C# básicos
  tenían una o dos. Se amplía por ahí.
- **Leer, revisar y explicar código ya están cubiertos** por Detecta el fallo,
  Revisión de código y Explicar, que son justo lo que sube. La pista de IA
  tiene ya las dos preguntas sobre la ronda con asistente.
- **Lo que no se hace:** practicar "prompting para entrevistas". No puntúa
  (Interview Cake, arriba) y la app no es un copiloto.

## Lo que no se encontró o queda sin confirmar

- La política oficial de Meta y de Google para candidatos: solo hay fuentes de
  segunda mano.
- Si Amazon permite IA en sus pruebas: las fuentes se contradicen.
- Datos de cómo entrevistan las empresas españolas en 2026 más allá de "seis de
  trece rehicieron la prueba técnica" (Manfred).
- La encuesta de Stack Overflow 2026 (publicada en octubre): The Register redirige
  a otro dominio y no se siguió. Según el resumen del buscador, la mitad de los
  desarrolladores solo se fía de la IA si puede comprobarlo fácilmente
  (resumen, 16-12-2026).
- El informe original de Manfred y los estudios de Cornell/Fujitsu y Gartner.
