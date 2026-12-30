# Eskala Book — Índice de reglas de JavaScript

> Generado automáticamente desde `src/content/notes/javascript/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Event loop](rules/event-loop.md): Cómo JavaScript ejecuta código asíncrono con un solo hilo.
- [Módulos (ES Modules)](rules/es-modules.md): Cómo funcionan import y export, y en qué se diferencian de CommonJS.
- [Tipos y coerción](rules/tipos-y-coercion.md): Los tipos primitivos de JavaScript y cómo convierte valores implícitamente.
- [Promesas](rules/promesas.md): Qué es una Promise, sus estados y cómo combinar varias.
- [Scope y closures](rules/scope-y-closures.md): Dónde vive una variable y por qué una función recuerda su entorno.
- [Tree-shaking, barrel files y code splitting](rules/tree-shaking-y-bundling.md): Cómo los bundlers eliminan código muerto, por qué los barrel files inflan el bundle y cuándo usar import().
- [async / await](rules/async-await.md): Sintaxis para escribir código asíncrono que se lee como síncrono.
- [this](rules/this.md): Cómo se decide el valor de this según la forma en que se llama una función.
- [Manejo de errores asíncronos](rules/errores-asincronos.md): Dónde y cómo capturar errores en código con promesas y async/await.
- [Prototipos y clases](rules/prototipos.md): La herencia prototípica que hay debajo de la sintaxis class.
- [Fetch, timeouts y AbortController](rules/fetch-y-abort-controller.md): Manejo correcto de respuestas HTTP con fetch, cancelación de peticiones obsoletas y timeouts con AbortSignal.
- [Inmutabilidad y colecciones](rules/inmutabilidad-y-colecciones.md): Copia superficial frente a profunda, métodos que no mutan arrays y cuándo usar Map o Set.
- [DOM, eventos y delegación](rules/dom-y-eventos.md): Propagación de eventos (capture y bubbling), delegación en un contenedor, preventDefault frente a stopPropagation y limpieza con AbortController.
- [Fechas, zonas horarias e Intl](rules/fechas-y-intl.md): Las trampas clásicas de Date (UTC frente a hora local, mutabilidad), formateo nativo con Intl y la evolución hacia Temporal.
