# tsconfig

Referencia: https://codebase.elmerjacobo.dev/typescript/tsconfig/

## Buenas prácticas

- Empieza siempre con `strict: true`, `noUncheckedIndexedAccess: true` y `verbatimModuleSyntax: true`. Activarlos después en un proyecto grande es costoso.
- Extiende la base del framework (`astro/tsconfigs/strict`, `@tsconfig/node22`) en lugar de escribir todo a mano.
- Aplica rigor total en código de producción (`src/`) y criterio pragmático en tests o fixtures, sin relajar el `tsconfig` principal.
- Ejecuta la comprobación de tipos en CI (`tsc --noEmit`, `astro check`, `vue-tsc`).

## Seguridad y rendimiento

- `skipLibCheck: true` acelera mucho la compilación sin perder seguridad en tu código.
- `incremental: true` cachea resultados entre ejecuciones en proyectos grandes.

## Checklist de revisión

- [ ] ¿Desactiva `strict` u opciones estrictas para que el código compile?
- [ ] ¿Usa `moduleResolution` antiguo (`node`) en un proyecto con bundler?
- [ ] ¿El proyecto comprueba tipos en CI o solo confía en el editor?
