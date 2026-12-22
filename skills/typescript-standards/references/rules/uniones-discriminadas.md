# Uniones discriminadas y exhaustividad

Referencia: https://codebase.elmerjacobo.dev/typescript/uniones-discriminadas/

## Buenas prácticas

- Usa un discriminante con nombres consistentes (`type`, `kind` o `status`) y valores literales (`'paid'`, `'refunded'`), nunca `string` genérico.
- Añade `assertNever` en el `default` de tus `switch` sobre dominios cerrados (eventos, pagos, pasos de un flujo).
- Si dos campos solo existen juntos (por ejemplo `discountCode` y `discountAmount`), agrúpalos en su propia rama en lugar de poner ambos como opcionales (`?`).

## Seguridad y rendimiento

- Cero coste en runtime: las uniones discriminadas se eliminan al compilar y evitan comprobaciones defensivas redundantes (`user?.profile?.email ?? ''`) repartidas por el código.
- En reglas de negocio sensibles (roles, estados de pago o suscripción), la exhaustividad impide que un estado nuevo caiga accidentalmente en un `else` permisivo.

## Checklist de revisión

- [ ] ¿Modeló un flujo con 3+ booleanos (`isLoading`, `isError`, `isSuccess`) en vez de una unión discriminada?
- [ ] ¿Tiene interfaces llenas de propiedades opcionales (`?`) que en realidad dependen de un `type` o `status`?
- [ ] ¿El `switch` usa `default: return null` silencioso en lugar de comprobar exhaustividad con `never`?
