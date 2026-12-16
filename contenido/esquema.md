# Formato del banco de preguntas

Cada fichero de `contenido/pistas/<pista>/<familia>.json` contiene las preguntas
de una familia. El contrato exacto está en `src/features/preguntas/esquema.ts`
(zod) y se comprueba con `pnpm contenido:validar`. Nada entra sin pasar el
validador y sin revisión humana en una pull request.

## Pistas

`fundamentos`, `javascript`, `typescript`, `react`, `nextjs`, `web`, `node`, `dotnet`,
`datos`, `arquitectura`, `devops`, `ia`, `comportamental`.

## Tipos y modos

| `tipo`           | Qué es                                                                     | `modos` habituales |
| ---------------- | -------------------------------------------------------------------------- | ------------------ |
| `definicion`     | "¿Qué es X?"                                                               | `flash`, `verbal`  |
| `fundamento`     | "¿Para qué sirve X, cuándo lo usarías, qué problema resuelve?"             | `flash`, `verbal`  |
| `razonamiento`   | "¿Cómo harías X?" con datos concretos (100.000 pedidos, 1 millón de filas) | `verbal`, `diseno` |
| `kata`           | Ejercicio de código con casos de prueba ejecutables                        | `kata`             |
| `review`         | Fragmento de código con problemas plantados; el candidato los encuentra    | `review`           |
| `diseno`         | Diseño de sistemas o de API                                                | `diseno`           |
| `comportamental` | Situaciones (STAR) y screening de RRHH                                     | `star`             |

El modo `fallo` (Detecta el fallo) usa `tipo` `fundamento` con bloque `test`; ver su sección.

## Reglas de redacción

- `texto.es` es la pregunta tal como la haría un entrevistador en España.
  `texto.en` es cómo se preguntaría en inglés, no una traducción literal.
- Términos técnicos en inglés como se usan en la industria (closure, event loop).
- **Lenguaje llano, como se lo contarías a un compañero** (pedido el 15-10-2026).
  Segunda persona, frases cortas, palabras de todos los días. Primero qué pasa
  o qué hace la solución, con un ejemplo si ayuda; después el porqué. El
  término técnico se usa solo cuando lo vas a oír en la entrevista, y la
  primera vez se explica ("a eso se le llama closure: …"). Notaciones como
  O(n²) van acompañadas de lo que significan en la práctica ("con cincuenta
  mil elementos tarda segundos"). Nada de "cabe destacar", "es importante
  notar" ni frases de manual. La rúbrica es la excepción: son criterios para
  corregir y pueden ser precisos.
- `rubrica.junior` y `rubrica.senior` son listas de criterios observables, en
  infinitivo o en tercera persona ("Define…", "Menciona…", "Da la complejidad").
  La senior incluye siempre lo de la junior y añade profundidad: complejidad,
  alternativas descartadas, cómo lo probaría, cómo escala, lo explica sin que se lo pidan.
- `respuestaModelo` es markdown: qué dice una respuesta que aprueba, sin
  copiar texto literal de fuentes con licencia restrictiva.
- `fuentes`: al menos una, con `url`, `fecha` (AAAA-MM-DD, cuándo se verificó)
  y `tipo` (`leida` si se leyó la página, `resumen` si solo el resumen del buscador).
- `origen`: `curada` (tomada y adaptada de una fuente con licencia que lo
  permite), `generada-revisada` (redactada a partir de fuentes y revisada por
  una persona), `entrevista-real` (la contó alguien que la vivió).
- `estado`: `borrador` hasta que una persona la revisa; `publicada`; `obsoleta`
  con `motivoObsoleta`.
- `id`: slug estable con prefijo de pista (`js-closures-01`). Nunca cambia.
  `version` sube al cambiar texto o rúbrica.

## Katas

`kata.funcion` es el nombre de la función exportada. `kata.casos` son casos
serializables: `entrada` es la lista de argumentos y `esperado` el resultado
comparado estructuralmente; `lanza` (texto del error) sustituye a `esperado`
cuando se espera excepción. Solo tipos serializables en JSON (sin funciones,
fechas ni Map en los casos; si el ejercicio los necesita, se describen en
`contexto` y se comprueban con `lanza` o con un resultado derivado).

## Detecta el fallo

El modo `fallo` enseña la respuesta de un candidato a una pregunta de entrevista y
tú eliges qué le dirías. Se responde como un Tipo test (cuatro opciones con su
porqué), pero la pregunta es otra. Reglas:

- `modos: ["fallo"]`, `tipo: "fundamento"`, y el bloque `test` como en Tipo test.
- `texto.es`: "Te preguntan en una entrevista: \"…\". Un candidato responde lo de
  abajo. ¿Qué le dirías?" (sin comillas «», que no pasan el test de tipografía).
- `contexto` (obligatorio en este modo): `**Responde el candidato:**` y, debajo, su
  respuesta en una cita (`> …`). La respuesta tiene un fallo sutil y una sola
  corrección posible, o es correcta: **al menos una de cada cuatro tiene que ser
  correcta**, para que no se aprenda "siempre hay un fallo".
- Opciones: una correcta (la que nombra el fallo, o "es correcta" si no lo hay) y
  tres que suenan razonables pero no lo son, cada una con su porqué.
- `fuentes`: las de la pregunta en la que se basa. Nada de fallos inventados
  sobre un hecho sin fuente.
- Mínimo cuatro preguntas por nivel, como el resto de modos.

## Tipo test

El modo `flash` se llama Tipo test en pantalla y **solo ofrece preguntas con
bloque `test`**. Condición innegociable: ninguna entra sin el porqué de cada
opción, también de las falsas; sin eso el modo enseña el error. Si una
pregunta no tiene buenos distractores, se queda fuera del modo.

- Solo para `tipo` `definicion` o `fundamento`, y la pregunta tiene que estar en
  `modos` con `flash` (o con `fallo`). Nunca katas, diseño ni comportamental.
- `test.enunciado` (opcional): la pregunta concreta a la que responden las
  opciones, cuando `texto.es` pide varias cosas o un ejemplo propio.
- `test.opciones`: exactamente cuatro, distintas, de hasta 140 caracteres, cada
  una con su `porque` (20 a 320). Los distractores son errores que la gente
  comete de verdad, no rellenos absurdos.
- `test.correcta`: índice de 0 a 3. El test de coherencia exige que la correcta
  se reparta entre las cuatro letras y que no sea la opción más larga en más del
  40 % del banco: son las dos pistas por las que se acierta sin saber.
- Se escriben una vez, se guardan aquí y entran por PR. No se generan al vuelo.

## Resumen (la idea en una frase)

`resumen` (opcional, 20 a 240 caracteres) es la cara de atrás de la tarjeta del
repaso relámpago: lo que intentas recordar antes de girar. No es un texto para
leer. Sin él se usa la primera frase de `respuestaModelo`, que en las
definiciones suele bastar; en las de razonamiento esa frase es larga y se
recorta, así que ahí conviene escribirlo.

## Ejemplo mínimo

```json
{
  "pista": "javascript",
  "familia": "closures",
  "preguntas": [
    {
      "id": "js-closures-01",
      "version": 1,
      "pista": "javascript",
      "familia": "closures",
      "tipo": "definicion",
      "modos": ["flash", "verbal"],
      "nivelMinimo": "junior",
      "frecuencia": "alta",
      "texto": {
        "es": "¿Qué es un closure y para qué lo has usado?",
        "en": "What is a closure and when have you used one?"
      },
      "rubrica": {
        "junior": [
          "Define closure como función que conserva su ámbito léxico",
          "Da un ejemplo (contador, callback)"
        ],
        "senior": [
          "Lo anterior",
          "Explica el riesgo de fugas de memoria y de capturar variables de bucle",
          "Relaciona con módulos y con hooks de React"
        ]
      },
      "respuestaModelo": "Una función que recuerda las variables del ámbito donde se creó aunque se ejecute fuera de él…",
      "etiquetas": ["scope"],
      "fuentes": [
        {
          "url": "https://github.com/lydiahallie/javascript-questions",
          "fecha": "2026-09-14",
          "tipo": "leida"
        }
      ],
      "origen": "curada",
      "estado": "publicada"
    }
  ]
}
```
