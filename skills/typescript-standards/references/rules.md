# Code Base — Reglas de TypeScript

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/typescript/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/typescript/

---

## Tipos básicos

Referencia: https://codebase.elmerjacobo.dev/typescript/tipos-basicos/

### Buenas prácticas

- Deja que TypeScript infiera variables locales y funciones internas; anota parámetros y retornos de funciones exportadas.
- Usa `unknown` en lugar de `any` para datos de origen incierto.
- Usa uniones de literales (`'admin' | 'editor'`) en lugar de `string` genérico.
- Usa `type` por defecto para todo; reserva `interface` para _module augmentation_ o contratos extensibles de clases (evita _declaration merging_ accidental).
- Prefiere `undefined` en tu código propio y acepta `null` solo en fronteras externas (DB, APIs JSON, DOM).
- Usa `readonly` en estructuras compartidas o de configuración para evitar mutaciones accidentales, sin añadir ruido en variables internas triviales.

### Seguridad y rendimiento

- Los tipos no protegen de inputs maliciosos: valida en runtime todo lo que entra (requests, formularios, JSON, variables de entorno).
- Tipos muy complejos (condicionales recursivos) ralentizan el editor y el build.

### Checklist de revisión

- [ ] ¿Hay `any` o `as Tipo` para "hacer que compile"?
- [ ] ¿Se tipan respuestas de API sin validarlas?
- [ ] ¿Se usa `string` donde una unión de literales sería más precisa?
- [ ] ¿Usa `@ts-ignore`? Prefiere `@ts-expect-error` con un comentario del motivo, o mejor, arregla el tipo.

---

## Narrowing

Referencia: https://codebase.elmerjacobo.dev/typescript/narrowing/

### Buenas prácticas

- Modela estados con **uniones discriminadas** (`kind`, `status`, `type`) en lugar de muchos campos opcionales.
- Añade el caso `never` en `switch` sobre uniones.
- Prefiere comprobaciones del lenguaje (`typeof`, `in`) a `as`.

### Seguridad y rendimiento

- Un type guard mal escrito es tan peligroso como un `as`: el compilador confía en él. Para datos externos, usa un validador (Zod) en lugar de guards manuales.

### Checklist de revisión

- [ ] ¿Usa `as` donde una comprobación con `typeof`/`in` bastaría?
- [ ] ¿Los `switch` sobre uniones tienen caso `never`?
- [ ] ¿Los type guards comprueban realmente todas las propiedades que prometen?
- [ ] ¿Usa `!` (non-null assertion) para callar errores de `null`?

---

## Genéricos

Referencia: https://codebase.elmerjacobo.dev/typescript/genericos/

### Buenas prácticas

- Usa nombres descriptivos cuando haya más de uno: `<Item, Key extends keyof Item>` en lugar de `<T, U>`.
- Si el genérico aparece una sola vez en la firma, probablemente no lo necesitas.
- Deja que se infiera; pásalo explícito solo cuando no se pueda inferir.

### Seguridad y rendimiento

- Un genérico sobre `fetch` o `JSON.parse` da una falsa sensación de seguridad: el tipo es una promesa que nadie comprueba.
- Genéricos anidados y condicionales profundos degradan el rendimiento del compilador.

### Checklist de revisión

- [ ] ¿Hay genéricos usados una sola vez en la firma?
- [ ] ¿Se usa `getJson<T>` con datos externos sin validación?
- [ ] ¿Faltan restricciones (`extends`) que harían el código más seguro?

---

## Utility types

Referencia: https://codebase.elmerjacobo.dev/typescript/utility-types/

### Buenas prácticas

- Deriva tipos en lugar de duplicarlos: si cambias `User`, todo lo derivado se actualiza.
- Usa `Record<Union, Value>` para mapas que deben cubrir todos los casos.
- Si usas Zod, deriva el tipo del schema con `z.infer<typeof schema>`: el schema es la fuente de verdad.

### Seguridad y rendimiento

- `Omit<User, 'passwordHash'>` evita exponer el campo **en tipos**, pero no en runtime: si devuelves el objeto completo de la base de datos, el hash viaja igual. Selecciona campos explícitamente al serializar.

### Checklist de revisión

- [ ] ¿Hay interfaces casi idénticas que podrían derivarse de una sola?
- [ ] ¿Se usa `Partial` para "que compile" en funciones que necesitan campos obligatorios?
- [ ] ¿Se oculta un campo sensible solo a nivel de tipo, pero se envía igual?

---

## tsconfig

Referencia: https://codebase.elmerjacobo.dev/typescript/tsconfig/

### Buenas prácticas

- Empieza siempre con `strict: true`, `noUncheckedIndexedAccess: true` y `verbatimModuleSyntax: true`. Activarlos después en un proyecto grande es costoso.
- Extiende la base del framework (`astro/tsconfigs/strict`, `@tsconfig/node22`) en lugar de escribir todo a mano.
- Aplica rigor total en código de producción (`src/`) y criterio pragmático en tests o fixtures, sin relajar el `tsconfig` principal.
- Ejecuta la comprobación de tipos en CI (`tsc --noEmit`, `astro check`, `vue-tsc`).

### Seguridad y rendimiento

- `skipLibCheck: true` acelera mucho la compilación sin perder seguridad en tu código.
- `incremental: true` cachea resultados entre ejecuciones en proyectos grandes.

### Checklist de revisión

- [ ] ¿Desactiva `strict` u opciones estrictas para que el código compile?
- [ ] ¿Usa `moduleResolution` antiguo (`node`) en un proyecto con bundler?
- [ ] ¿El proyecto comprueba tipos en CI o solo confía en el editor?

---

## Uniones discriminadas y exhaustividad

Referencia: https://codebase.elmerjacobo.dev/typescript/uniones-discriminadas/

### Buenas prácticas

- Usa un discriminante con nombres consistentes (`type`, `kind` o `status`) y valores literales (`'paid'`, `'refunded'`), nunca `string` genérico.
- Añade `assertNever` en el `default` de tus `switch` sobre dominios cerrados (eventos, pagos, pasos de un flujo).
- Si dos campos solo existen juntos (por ejemplo `discountCode` y `discountAmount`), agrúpalos en su propia rama en lugar de poner ambos como opcionales (`?`).

### Seguridad y rendimiento

- Cero coste en runtime: las uniones discriminadas se eliminan al compilar y evitan comprobaciones defensivas redundantes (`user?.profile?.email ?? ''`) repartidas por el código.
- En reglas de negocio sensibles (roles, estados de pago o suscripción), la exhaustividad impide que un estado nuevo caiga accidentalmente en un `else` permisivo.

### Checklist de revisión

- [ ] ¿Modeló un flujo con 3+ booleanos (`isLoading`, `isError`, `isSuccess`) en vez de una unión discriminada?
- [ ] ¿Tiene interfaces llenas de propiedades opcionales (`?`) que en realidad dependen de un `type` o `status`?
- [ ] ¿El `switch` usa `default: return null` silencioso en lugar de comprobar exhaustividad con `never`?

---

## Validación en runtime y satisfies

Referencia: https://codebase.elmerjacobo.dev/typescript/validacion-en-runtime/

### Buenas prácticas

- Trata cualquier `JSON.parse()`, `response.json()`, `process.env`, query param o mensaje de `postMessage` como `unknown` hasta que pase por un validador o type guard.
- Respeta el validador que ya use el repositorio (Zod, Valibot, ArkType…); si no hay ninguno, propón Zod y deriva los tipos desde el schema (`z.infer`).
- Usa `safeParse()` cuando el fallo es un flujo esperado (entrada de usuario o respuesta de API) y `parse()` cuando el fallo debe abortar el proceso (arranque).
- Prefiere `satisfies` sobre anotaciones amplias (`: Record<string, ...>`) y sobre aserciones (`as`).

### Seguridad y rendimiento

- **Confiar en `as` es un hueco de seguridad**: si un endpoint confía en `req.body as UpdateUserDto`, un atacante puede enviar tipos inesperados (objetos en lugar de strings, arrays gigantes, campos extra).
- Valida una sola vez en el borde de entrada (controller, loader, cliente HTTP); dentro del dominio ya puedes confiar en los tipos sin revalidar en cada función interna.

### Checklist de revisión

- [ ] ¿Hay `await res.json() as MiTipo` o `JSON.parse(str) as MiTipo` sin validación real?
- [ ] ¿Aparece `as unknown as ...` o `as any` para silenciar un error del compilador?
- [ ] ¿Se duplican interfaces a mano que ya podrían derivarse con `z.infer<typeof schema>`?
- [ ] ¿Se leen `process.env.*` con `!` (`process.env.API_KEY!`) en lugar de validarlos al arrancar?

---

## Tipos avanzados (keyof, mapped, conditional)

Referencia: https://codebase.elmerjacobo.dev/typescript/tipos-avanzados/

### Buenas prácticas

- Usa `as const` + `(typeof LIST)[number]` en lugar de `enum` de TypeScript: no emite código extra y funciona igual en runtime y tipos.
- Comenta la intención de cualquier conditional type complejo y comprueba cómo se ve el tipo inferido al pasar el cursor en el editor.
- Regla práctica: si un tipo tarda más en entenderse que el problema que resuelve, escribe una interfaz explícita más simple.

### Seguridad y rendimiento

- **Coste en el compilador y el IDE**: tipos condicionales recursivos profundos o template literals con combinaciones cartesianas grandes (`${A}-${B}-${C}`) ralentizan `tsc` y pueden disparar `TS2589: Type instantiation is excessively deep`.
- Si necesitas depurar un tipo complejo en tus tests de tipos, mantén pruebas de tipos simples (`satisfies`) en lugar de capas de helpers opacos.

### Checklist de revisión

- [ ] ¿Reimplementa utility types que ya existen (`Awaited`, `ReturnType`, `Parameters`, `NonNullable`)?
- [ ] ¿Duplica listas de strings en una constante y en un `type` manual en vez de usar `as const`?
- [ ] ¿Hay tipos condicionales anidados de 4+ niveles difíciles de leer que pueden simplificarse?
- [ ] ¿Usa `enum` clásico donde un objeto `as const` o una unión literal sería más limpio?

---

## Funciones, callbacks y tipado de errores

Referencia: https://codebase.elmerjacobo.dev/typescript/funciones-y-errores/

### Buenas prácticas

- En callbacks usa `() => void` (no `() => undefined`): permite pasar arrow functions concisas (`() => list.push(x)`) sin errores artificiales.
- Prefiere parámetros con uniones (`number | string`) frente a sobrecargas cuando el tipo de retorno no dependa del parámetro.
- Aplica un enfoque híbrido de errores: usa `throw` con `Error` y `{ cause }` por defecto, y reserva una unión discriminada (`{ ok: true; data: T } | { ok: false; error: E }`) para fallos esperados de negocio (pagos, permisos, validación).
- Encadena siempre el error original con `new Error('contexto', { cause: error })` para no perder el stack trace real en producción.
- Crea subclases de `Error` (`class HttpError extends Error`) solo cuando el llamador necesite distinguirlas con `instanceof` o leer metadatos estructurados (`status`, `code`).

### Seguridad y rendimiento

- **Cross-realm `instanceof Error`**: si un error viene de un `iframe`, Worker o VM distinta, `error instanceof Error` puede devolver `false`. En ES2024+ existe `Error.isError(value)` (o comprobar `typeof value === 'object' && value !== null && 'message' in value`).
- Nunca devuelvas `error.stack` ni `error.cause` crudos en respuestas HTTP al cliente: expone rutas internas y detalles de infraestructura.

### Checklist de revisión

- [ ] ¿Usa `catch (error: any)` en lugar de hacer narrowing sobre `unknown`?
- [ ] ¿Re-lanza `throw new Error('Failed')` perdiendo el error original por omitir `{ cause: error }`?
- [ ] ¿Escribe 4 sobrecargas donde un parámetro con unión o genérico sería más claro y mantenible?
- [ ] ¿Declara callbacks con `Function` genérico (equivale a `any` en parámetros y retorno) en lugar de una firma concreta `(...args) => void`?

---

## Módulos, import type y declaraciones .d.ts

Referencia: https://codebase.elmerjacobo.dev/typescript/modulos-y-declaraciones/

### Buenas prácticas

- Activa `"verbatimModuleSyntax": true` en `tsconfig.json`: garantiza que los tipos siempre se importen con `import type` y evita dependencias circulares fantasmas.
- Incluye siempre al menos un `import` o `export` en tus archivos de augmentación (`.d.ts`) cuando quieras que actúen como **módulos** y no contaminen el scope global accidentalmente.
- Si necesitas silenciar un error temporalmente por un bug real de terceros, usa `@ts-expect-error` con comentario explicativo (nunca `@ts-ignore`): cuando el problema se resuelva, TypeScript te avisará para borrar el comentario.

### Seguridad y rendimiento

- **Eliminación garantizada en el bundle**: con `import type`, importar un tipo desde un módulo pesado (por ejemplo el SDK del servidor o un esquema grande) garantiza que **0 bytes** de ese módulo entren al bundle del cliente.
- **No pongas `declare module '*'` genérico**: convierte cualquier importación mal escrita en `any`, anulando la verificación de rutas y tipos en todo el proyecto.

### Checklist de revisión

- [ ] ¿La IA metió `// @ts-ignore` o `// @ts-nocheck` en vez de tipar o corregir el problema?
- [ ] ¿Mezcla imports de tipos sin `import type` en un proyecto con Vite, Astro o `verbatimModuleSyntax`?
- [ ] ¿Creó un `declare module '*'` comodín que desactiva tipos para cualquier paquete?
- [ ] ¿Re-exporta tipos con `export { MyType }` en lugar de `export type { MyType }`?
