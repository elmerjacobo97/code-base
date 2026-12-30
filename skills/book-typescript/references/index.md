# Eskala Book — Índice de reglas de TypeScript

> Generado automáticamente desde `src/content/notes/typescript/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Tipos básicos](rules/tipos-basicos.md): Anotaciones, inferencia, interfaces, uniones y cuándo escribir tipos explícitos.
- [Narrowing](rules/narrowing.md): Cómo TypeScript reduce un tipo amplio a uno concreto mediante comprobaciones.
- [Genéricos](rules/genericos.md): Funciones y tipos reutilizables que conservan la información de tipo.
- [Utility types](rules/utility-types.md): Tipos incluidos en TypeScript para derivar tipos nuevos sin duplicarlos.
- [tsconfig](rules/tsconfig.md): Las opciones del compilador que más importan y una base recomendada.
- [Uniones discriminadas y exhaustividad](rules/uniones-discriminadas.md): Modelar estados con un campo discriminante para hacer imposibles los estados inválidos y verificar todos los casos con never.
- [Validación en runtime y satisfies](rules/validacion-en-runtime.md): Por qué los tipos desaparecen al compilar, cómo validar datos externos en el borde y la diferencia entre as y satisfies.
- [Tipos avanzados (keyof, mapped, conditional)](rules/tipos-avanzados.md): Derivar tipos automáticamente con keyof, typeof, mapped types, conditional types y template literals sin caer en sobreingeniería.
- [Funciones, callbacks y tipado de errores](rules/funciones-y-errores.md): void frente a undefined en callbacks, sobrecargas frente a uniones, unknown en bloques catch y Error con cause.
- [Módulos, import type y declaraciones .d.ts](rules/modulos-y-declaraciones.md): Cómo separar tipos de código en runtime con import type, verbatimModuleSyntax y ampliar tipos externos con module augmentation.
