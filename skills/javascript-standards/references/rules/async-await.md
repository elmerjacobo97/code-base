# async / await

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/async-await/

## Buenas prácticas

- Usa `await` en serie solo cuando una petición depende del resultado de otra.
- Captura errores donde puedas **hacer algo** con ellos (mostrar un mensaje, reintentar), no en cada función.
- Usa `for...of` con `await` si necesitas procesar en orden; `Promise.all` + `map` si no.

## Seguridad y rendimiento

- Las cascadas de `await` innecesarias son una causa frecuente de lentitud en endpoints y Server Components.
- Añade un **timeout** a peticiones externas (`AbortSignal.timeout(5000)`) para que un servicio lento no bloquee tu función indefinidamente.

## Checklist de revisión

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Usa `async` dentro de `forEach`?
- [ ] ¿Falta algún `await` (variables que son promesas sin querer)?
- [ ] ¿Las llamadas a servicios externos tienen timeout?
