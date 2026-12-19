# Code Base — Reglas de JavaScript

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/javascript/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/javascript/

---

## Event loop

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/event-loop/

### Buenas prácticas

- Mantén las tareas síncronas cortas (menos de ~50 ms) para no bloquear la interfaz.
- Mueve cálculos pesados a un **Web Worker** (navegador) o `worker_threads` (Node).
- `setTimeout(fn, 0)` no significa "inmediato": significa "después de las microtasks y de las tasks ya encoladas".

### Seguridad y rendimiento

- Un hilo bloqueado empeora el **INP** (Interaction to Next Paint) de Core Web Vitals.
- En Node.js, un cálculo síncrono pesado bloquea **todas** las peticiones del servidor, no solo una.
- **ReDoS**: nunca construyas `new RegExp(userInput)` sin escapar caracteres especiales ni uses regex con cuantificadores anidados sobre entrada externa; un input malicioso puede congelar el event loop.
- Usa la pestaña Performance de DevTools para encontrar "long tasks".

### Checklist de revisión

- [ ] ¿Hay bucles o cálculos pesados síncronos en manejadores de eventos o rutas de servidor?
- [ ] ¿Usa APIs síncronas de Node (`readFileSync`, `execSync`) dentro de un request?
- [ ] ¿Usa `setTimeout` para "esperar a que algo cargue" en lugar de esperar la promesa real?

---

## Módulos (ES Modules)

Referencia: https://codebase.elmerjacobo.dev/javascript/modulos/es-modules/

### Buenas prácticas

- Prefiere **named exports**: permiten autocompletado y renombrado seguro. Usa `default` solo si el framework lo exige (p. ej. páginas de Next.js).
- Un módulo, una responsabilidad.
- Evita archivos "barrel" (`index.js` que reexporta todo) en carpetas grandes: dificultan el tree shaking y crean ciclos.

### Seguridad y rendimiento

- `import()` dinámico reduce el bundle inicial y mejora el LCP.
- Nunca construyas la ruta de un `import()` con datos del usuario.
- Importa solo lo que usas (`import { debounce } from 'lodash-es'`) para que el tree shaking funcione.

### Checklist de revisión

- [ ] ¿Mezcla `require` e `import` en el mismo proyecto?
- [ ] ¿Importa librerías enteras para usar una función?
- [ ] ¿Ejecuta lógica al importar el módulo?
- [ ] ¿Introduce dependencias circulares?

---

## Tipos y coerción

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/tipos-y-coercion/

### Buenas prácticas

- Usa siempre `===` y `!==`.
- Convierte de forma explícita con `Number()`, `String()`, `Boolean()`.
- Usa `??` para valores por defecto cuando `0` o `''` son válidos.
- Comprueba `NaN` con `Number.isNaN()`, nunca con `=== NaN`.

### Seguridad y rendimiento

- Nunca confíes en el tipo de datos externos (inputs, JSON, query params): valídalos en el borde (p. ej. con Zod).
- Envuelve `JSON.parse()` en `try/catch` cuando el origen no sea de confianza (`localStorage`, cookies, webhooks, payloads externos): un string truncado o corrupto lanza `SyntaxError` síncrono.
- Usa `crypto.randomUUID()` (o `crypto.getRandomValues`) para generar IDs o tokens; nunca uses `Math.random()`.
- Para dinero, usa enteros (céntimos) o `bigint`; los `number` son flotantes IEEE 754.
- `Number.MAX_SAFE_INTEGER` es `2^53 - 1`: IDs más grandes deben ir como `string` o `bigint`.

### Checklist de revisión

- [ ] ¿Usa `==` en algún sitio? Cámbialo a `===`.
- [ ] ¿Usa `||` para valores por defecto donde `0`, `false` o `''` son válidos?
- [ ] ¿Opera con valores de formularios o query params sin convertirlos?
- [ ] ¿Calcula dinero con decimales?

---

## Promesas

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/promesas/

### Buenas prácticas

- Siempre termina una cadena con `.catch()` o maneja el error con `try/catch` y `await`.
- Usa `Promise.all` para tareas independientes; no las encadenes una tras otra.
- Devuelve (`return`) la promesa dentro de `.then()` para no romper la cadena.

### Seguridad y rendimiento

- Una promesa rechazada sin manejar dispara `unhandledrejection`; en Node puede **terminar el proceso**.
- `Promise.all` sobre miles de peticiones puede saturar el servidor: limita la concurrencia (lotes o una librería como `p-limit`).

### Checklist de revisión

- [ ] ¿Comprueba `response.ok` después de `fetch`?
- [ ] ¿Hay cadenas sin `.catch()` ni `try/catch`?
- [ ] ¿Envuelve en `new Promise` algo que ya devuelve una promesa?
- [ ] ¿Usa `Promise.all` cuando un fallo parcial debería tolerarse (`allSettled`)?

---

## Scope y closures

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/scope-y-closures/

### Buenas prácticas

- Usa `const` por defecto y `let` solo si reasignas. Evita `var`.
- Usa closures para encapsular estado privado en lugar de variables globales.
- Mantén los scopes pequeños: declara la variable lo más cerca posible de su uso.

### Seguridad y rendimiento

- Nunca uses `eval()`, `new Function()` ni `setTimeout("código")` con strings: permiten ejecución arbitraria de código y rompen optimizaciones del motor.
- Un closure mantiene vivas en memoria las variables que referencia. Si guardas closures en listeners o caches globales sin limpiarlos, provocas **fugas de memoria**.
- Elimina listeners (`removeEventListener`) y temporizadores al desmontar componentes.

### Checklist de revisión

- [ ] ¿Aparece `var`? Sustitúyelo por `let`/`const`.
- [ ] En React: ¿un `useEffect` o `useCallback` lee estado que no está en sus dependencias?
- [ ] ¿Se registran listeners o intervalos sin limpieza?

---

## Tree-shaking, barrel files y code splitting

Referencia: https://codebase.elmerjacobo.dev/javascript/modulos/tree-shaking-y-bundling/

### Buenas prácticas

- Evita barrel files gigantes (`src/components/index.ts`) en aplicaciones; importa directo desde el archivo concreto (`@/components/Modal`).
- Usa **named exports** (`export function ...`) en librerías de utilidades: permiten importar solo lo necesario y facilitan el tree-shaking.
- Reserva `import()` dinámico para rutas, modales pesados, editores ricos o exportadores que la mayoría de visitas no abren.
- Evita ejecutar lógica con efectos secundarios en el nivel superior de un módulo (registrar listeners, mutar `window`, iniciar timers al importar).

### Seguridad y rendimiento

- **Tamaño de JS bloquea interactividad (INP / TTI)**: cada kilobyte de JavaScript tiene coste de descarga, parseo y ejecución en el hilo principal.
- **Rutas dinámicas en `import()`**: nunca pases entrada del usuario sin validar a `import(userPath)` — aparte de romper el análisis estático del bundler, puede exponer módulos internos inesperados.

### Checklist de revisión

- [ ] ¿La IA creó un `index.ts` con `export * from ...` por cada carpeta innecesariamente?
- [ ] ¿Importa toda una librería pesada (`import _ from 'lodash'`, `import * as icons`) en el bundle inicial en lugar de importar la función o icono concreto?
- [ ] ¿Ejecuta código con efectos secundarios (listeners, peticiones) al nivel superior de un módulo solo por importarlo?
- [ ] ¿Carga en el bundle inicial una librería pesada que solo se usa dentro de un modal o botón secundario?

---

## async / await

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/async-await/

### Buenas prácticas

- Usa `await` en serie solo cuando una petición depende del resultado de otra.
- Captura errores donde puedas **hacer algo** con ellos (mostrar un mensaje, reintentar), no en cada función.
- Usa `for...of` con `await` si necesitas procesar en orden; `Promise.all` + `map` si no.

### Seguridad y rendimiento

- Las cascadas de `await` innecesarias son una causa frecuente de lentitud en endpoints y Server Components.
- Añade un **timeout** a peticiones externas (`AbortSignal.timeout(5000)`) para que un servicio lento no bloquee tu función indefinidamente.

### Checklist de revisión

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Usa `async` dentro de `forEach`?
- [ ] ¿Falta algún `await` (variables que son promesas sin querer)?
- [ ] ¿Las llamadas a servicios externos tienen timeout?

---

## this

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/this/

### Buenas prácticas

- Usa arrow functions para callbacks dentro de métodos.
- Para pasar un método como callback, envuélvelo en una arrow function o usa `.bind(instance)`.
- No uses arrow functions como métodos de objetos literales si necesitas `this` del objeto.

### Seguridad y rendimiento

- Crear una arrow function en cada render (React) o cada iteración tiene un coste mínimo; prioriza claridad salvo que un profiler indique lo contrario.
- Guarda la referencia de `.bind()` si luego necesitas `removeEventListener`: cada `bind` crea una función nueva.

### Checklist de revisión

- [ ] ¿Se pasa un método de clase como callback sin `bind` ni arrow function?
- [ ] ¿Hay arrow functions como métodos de objetos que usan `this`?
- [ ] ¿Usa `const self = this`? Es un patrón antiguo; una arrow function lo sustituye.

---

## Manejo de errores asíncronos

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/errores-asincronos/

### Buenas prácticas

- Captura en el **borde**; en capas internas, solo para añadir contexto (`{ cause }`) o recuperarte.
- Lanza siempre instancias de `Error` (o subclases), nunca strings: pierdes el stack trace.
- Registra un manejador global como red de seguridad (`unhandledrejection` en navegador, `process.on('unhandledRejection')` en Node).

### Seguridad y rendimiento

- Nunca devuelvas `error.message` o el stack trace al cliente en producción: puede filtrar rutas, consultas SQL o secretos.
- Limita los reintentos, usa espera exponencial con jitter y **reintenta solo operaciones idempotentes** (`GET`/lecturas o peticiones con _idempotency key_, nunca un `POST` de creación o pago sin protección).

### Checklist de revisión

- [ ] ¿Hay `catch` vacíos o que solo hacen `console.log`?
- [ ] ¿Se envían mensajes de error internos al cliente?
- [ ] ¿Cada función tiene su propio `try/catch` redundante en lugar de capturar en el borde?
- [ ] ¿Los reintentos tienen límite?

---

## Prototipos y clases

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/prototipos/

### Buenas prácticas

- Prefiere **funciones y módulos** por defecto; reserva `class` para subclases de `Error`, recursos con ciclo de vida propio o APIs que lo exijan (evita `this` frágil y mejora el tree-shaking).
- Cuando necesites instancias, usa `class` con campos privados `#` en lugar de manipular `prototype` a mano.
- Prefiere **composición** sobre herencia profunda: más de 2 niveles suele ser una señal de diseño frágil.

### Seguridad y rendimiento

- **Prototype pollution**: fusionar JSON externo en objetos (`merge(target, userInput)`) puede escribir en `__proto__` y alterar todos los objetos. Valida claves o usa `Object.create(null)` / `Map` para diccionarios.
- Usa `Object.hasOwn(obj, key)` en lugar de `key in obj` (que recorre la cadena de prototipos) o `obj.hasOwnProperty(key)` (que falla en objetos `Object.create(null)` o con claves sobreescritas).
- No cambies el prototipo de un objeto ya creado (`Object.setPrototypeOf`): los motores lo desoptimizan.

### Checklist de revisión

- [ ] ¿Modifica prototipos nativos (`Array.prototype`, `String.prototype`)?
- [ ] ¿Hace deep merge de datos externos sin filtrar `__proto__`, `constructor`, `prototype`?
- [ ] ¿Crea jerarquías de herencia donde bastaría una función o composición?

---

## Fetch, timeouts y AbortController

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/fetch-y-abort-controller/

### Buenas prácticas

- Comprueba siempre `response.ok` antes de llamar a `response.json()` (un `502` suele devolver HTML, provocando un `SyntaxError` confuso si intentas parsearlo como JSON).
- Define siempre un timeout (`AbortSignal.timeout(ms)`) en llamadas a APIs externas o backends propios.
- Usa `AbortSignal.any([userSignal, AbortSignal.timeout(8000)])` cuando necesites combinar cancelación manual (al desmontar un componente) con timeout.
- Codifica URLs y parámetros de query con `new URL()` + `URLSearchParams` (o `encodeURIComponent`), nunca por concatenación directa.

### Seguridad y rendimiento

- **Fuga de credenciales (`credentials: 'include'`)**: no envíes cookies a orígenes externos que no confíes; por defecto `fetch` usa `same-origin`.
- **Cuerpo no consumido en Node.js**: si descartas una respuesta en un servidor sin leer el body, llama `await response.body?.cancel()` para liberar el socket de conexión.
- En React/SPAs, aborta siempre peticiones en el cleanup de `useEffect` para evitar actualizaciones tras desmontar o condiciones de carrera.

### Checklist de revisión

- [ ] ¿Se llama a `res.json()` sin comprobar antes `if (!res.ok)`?
- [ ] ¿Falta timeout (`AbortSignal.timeout`) en llamadas a servicios externos?
- [ ] ¿Hay un buscador o filtro reactivo sin `AbortController` para cancelar respuestas lentas?
- [ ] ¿Se interpolan valores del usuario en URLs sin `encodeURIComponent` / `URLSearchParams`?

---

## Inmutabilidad y colecciones

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/inmutabilidad-y-colecciones/

### Buenas prácticas

- Prefiere `toSorted()`, `toReversed()` y `toSpliced()` en lugar de `sort()`, `reverse()` y `splice()` cuando no quieras alterar el origen.
- Usa `map` y `filter` para transformaciones simples, `for...of` cuando haya `await`, `return` temprano o lógica multi-paso, y `Object.groupBy()` o `Map` en lugar de `reduce` complejos.
- Usa `structuredClone()` para copias profundas de datos serializables (mantiene `Date`, `Map`, `Set`, `RegExp`; lanza error si hay funciones o nodos DOM).
- Usa `Set` para membresía (`has`) y deduplicación; usa `Map` cuando las claves son dinámicas, no son strings o se añaden/eliminan con frecuencia.

### Seguridad y rendimiento

- **Prototype pollution**: usar un objeto plano (`const cache = {}`) como diccionario con claves controladas por el usuario (`cache[key]`) expone propiedades heredadas como `__proto__` o `constructor`. Usa `new Map()` o `Object.create(null)`.
- No clones estructuras gigantes en cada iteración de un bucle (`reduce` con `{ ...acc, [k]: v }` convierte un proceso O(n) en **O(n²)**); muta un acumulador local recién creado y devuélvelo al final.

### Checklist de revisión

- [ ] ¿Se llama `.sort()`, `.reverse()` o `.splice()` directamente sobre un parámetro, prop o estado?
- [ ] ¿Usa `JSON.parse(JSON.stringify(...))` cuando `structuredClone()` es más seguro y exacto?
- [ ] ¿Hace `{ ...acc, [item.id]: item }` dentro de un `reduce` sobre listas grandes?
- [ ] ¿Usa un objeto `{}` como mapa de claves provenientes del usuario en lugar de `Map`?

---

## DOM, eventos y delegación

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/dom-y-eventos/

### Buenas prácticas

- En delegación usa siempre `event.target.closest('button[data-action]')`: si el botón contiene un icono `<svg>`, `event.target` será el `<svg>`, no el `<button>`.
- Pasa `{ signal: controller.signal }` a `addEventListener` cuando registres listeners temporales: evita guardar referencias a cada función para llamar `removeEventListener`.
- Añade `{ passive: true }` a listeners de `scroll`, `wheel` o `touchstart` que no llamen `preventDefault()` para no bloquear el desplazamiento del navegador.
- Evita `stopPropagation()` salvo un motivo concreto: rompe silenciosamente analytics, cierres de menús al hacer clic fuera y delegación en `document`.

### Seguridad y rendimiento

- **Reflow / Layout thrashing**: leer propiedades geométricas (`offsetHeight`, `getBoundingClientRect()`) y escribir estilos alternadamente dentro de un bucle fuerza al navegador a recalcular el layout en cada iteración. Agrupa todas las lecturas primero y las escrituras después.
- **Fugas de memoria en SPAs**: registrar `document.addEventListener` dentro de un hook o evento que se dispara en cada navegación acumula listeners duplicados si no usas `{ signal }` o delegación registrada una sola vez.

### Checklist de revisión

- [ ] ¿Se usa `event.target === button` sin `closest()`, fallando al hacer clic en un icono o `<span>` interno?
- [ ] ¿Se registran listeners dentro de funciones repetitivas o eventos de navegación sin limpiarlos?
- [ ] ¿Se llama `stopPropagation()` cuando en realidad solo hacía falta `preventDefault()`?
- [ ] ¿Se inserta HTML dinámico con `innerHTML` en respuesta a eventos en lugar de `textContent` o `<template>`?

---

## Fechas, zonas horarias e Intl

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/fechas-y-intl/

### Buenas prácticas

- **Guarda y transmite instantes en UTC** en formato ISO 8601 con sufijo `Z` (`2026-12-18T22:30:00Z`), y convierte a la zona horaria del usuario únicamente en la capa de presentación.
- Para fechas puras de calendario (cumpleaños, fecha de factura, `updatedOn` en frontmatter), pásales `timeZone: 'UTC'` al formatearlas para evitar que usuarios en América las vean un día antes.
- Reutiliza las instancias de `Intl.DateTimeFormat` y `Intl.NumberFormat` fuera de bucles: crear el formateador es mucho más costoso que llamar `.format()`.
- Nunca sumes `24 * 60 * 60 * 1000` asumiendo que un día local siempre tiene 24 horas: los cambios de horario de verano (DST) producen días de 23 o 25 horas.

### Seguridad y rendimiento

- **Consistencia cliente/servidor (hydration mismatch)**: formatear `new Date()` sin un `locale` y `timeZone` explícitos en SSR (Astro, Next.js, Nuxt) produce distinto texto en el servidor (UTC) y en el cliente (hora local).
- **Validar fechas parseadas**: `new Date('texto-invalido')` no lanza error; devuelve un objeto `Date` cuyo `Number.isNaN(date.getTime())` es `true`. Compruébalo siempre antes de operar.

### Checklist de revisión

- [ ] ¿Formatea una fecha `'YYYY-MM-DD'` sin `timeZone: 'UTC'`, provocando el bug del día anterior en América?
- [ ] ¿Muta un objeto `Date` recibido como argumento con `.setDate()` / `.setHours()`?
- [ ] ¿Usa `new Date(2026, 12, 1)` olvidando que enero es `0`?
- [ ] ¿Instala `moment.js` (obsoleto y pesado) para formatear una fecha o moneda que `Intl` resuelve nativamente?
- [ ] ¿Recrea `new Intl.DateTimeFormat(...)` dentro de un `.map()` de cientos de filas?
