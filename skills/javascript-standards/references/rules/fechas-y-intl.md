# Fechas, zonas horarias e Intl

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/fechas-y-intl/

## Buenas prácticas

- **Guarda y transmite instantes en UTC** en formato ISO 8601 con sufijo `Z` (`2026-12-18T22:30:00Z`), y convierte a la zona horaria del usuario únicamente en la capa de presentación.
- Para fechas puras de calendario (cumpleaños, fecha de factura, `updatedOn` en frontmatter), pásales `timeZone: 'UTC'` al formatearlas para evitar que usuarios en América las vean un día antes.
- Reutiliza las instancias de `Intl.DateTimeFormat` y `Intl.NumberFormat` fuera de bucles: crear el formateador es mucho más costoso que llamar `.format()`.
- Nunca sumes `24 * 60 * 60 * 1000` asumiendo que un día local siempre tiene 24 horas: los cambios de horario de verano (DST) producen días de 23 o 25 horas.

## Seguridad y rendimiento

- **Consistencia cliente/servidor (hydration mismatch)**: formatear `new Date()` sin un `locale` y `timeZone` explícitos en SSR (Astro, Next.js, Nuxt) produce distinto texto en el servidor (UTC) y en el cliente (hora local).
- **Validar fechas parseadas**: `new Date('texto-invalido')` no lanza error; devuelve un objeto `Date` cuyo `Number.isNaN(date.getTime())` es `true`. Compruébalo siempre antes de operar.

## Checklist de revisión

- [ ] ¿Formatea una fecha `'YYYY-MM-DD'` sin `timeZone: 'UTC'`, provocando el bug del día anterior en América?
- [ ] ¿Muta un objeto `Date` recibido como argumento con `.setDate()` / `.setHours()`?
- [ ] ¿Usa `new Date(2026, 12, 1)` olvidando que enero es `0`?
- [ ] ¿Instala `moment.js` (obsoleto y pesado) para formatear una fecha o moneda que `Intl` resuelve nativamente?
- [ ] ¿Recrea `new Intl.DateTimeFormat(...)` dentro de un `.map()` de cientos de filas?
