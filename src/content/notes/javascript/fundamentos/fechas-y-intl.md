---
title: Fechas, zonas horarias e Intl
description: Las trampas clásicas de Date (UTC frente a hora local, mutabilidad), formateo nativo con Intl y la evolución hacia Temporal.
level: intermedio
tags: [fechas, timezone, intl, utc, date]
updatedOn: 2026-12-18
order: 7
---

## Qué es

Trabajar con fechas en JavaScript es una de las mayores fuentes de bugs silenciosos: `Date` es **mutable**, cuenta los meses desde `0`, e interpreta cadenas sin hora (`'2026-12-18'`) como **UTC** mientras que con hora (`'2026-12-18T00:00:00'`) las interpreta en **hora local**. Para mostrar fechas, monedas y números sin librerías pesadas existe la API nativa **`Intl`**.

## Cómo funciona

Un objeto `Date` solo almacena un número entero: milisegundos desde el 1 de enero de 1970 en UTC (**epoch**). Los problemas aparecen al convertir entre texto, almacenamiento en UTC y la zona horaria del navegador del usuario.

```mermaid
flowchart TD
  A["Almacenamiento y APIs<br/>ISO 8601 en UTC (2026-12-18T15:00:00Z)"] --> B{"¿Qué necesitas?"}
  B -- "Solo fecha de calendario (sin hora)" --> C["Guardar 'YYYY-MM-DD' y formatear con timeZone: 'UTC'"]:::info
  B -- "Instante exacto (cita, pago)" --> D["Formatear con Intl.DateTimeFormat en la zona del usuario"]:::ok
  B -- "new Date('2026-12-18') sin timeZone" --> E["En UTC-5 se muestra 17 de diciembre (bug off-by-one)"]:::err
```

## Uso correcto

Formatear fechas, fechas relativas y monedas con `Intl` nativo (cero dependencias):

```js
// Reuse formatter instances instead of recreating them inside loops
const dateFormatter = new Intl.DateTimeFormat('es-ES', {
	dateStyle: 'long',
	timeZone: 'UTC',
});

const currencyFormatter = new Intl.NumberFormat('es-PE', {
	style: 'currency',
	currency: 'PEN',
});

dateFormatter.format(new Date('2026-12-18')); // "18 de diciembre de 2026"
currencyFormatter.format(149.9); // "S/ 149.90"
```

## Ejemplo real

Calcular vencimientos sin mutar la fecha original y mostrar tiempo relativo (`"hace 3 días"`, `"en 2 horas"`):

```js
const relativeTime = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

function addDaysUtc(date, days) {
	// Never mutate the input Date; create a new instance
	const copy = new Date(date.getTime());
	copy.setUTCDate(copy.getUTCDate() + days);
	return copy;
}

function formatDaysUntil(targetDate, now = new Date()) {
	const diffDays = Math.round((targetDate.getTime() - now.getTime()) / 86_400_000);
	return relativeTime.format(diffDays, 'day');
}
```

> **Hacia `Temporal`**
>
> La especificación moderna `Temporal` (`Temporal.PlainDate`, `Temporal.ZonedDateTime`, `Temporal.Instant`) resuelve de raíz la mutabilidad y la ambigüedad entre fechas de calendario e instantes. Mientras compruebas soporte en tus navegadores objetivo, mantén `Date` inmutable en UTC y formatea siempre con `Intl`.

## Buenas prácticas

- **Guarda y transmite instantes en UTC** en formato ISO 8601 con sufijo `Z` (`2026-12-18T22:30:00Z`), y convierte a la zona horaria del usuario únicamente en la capa de presentación.
- Para fechas puras de calendario (cumpleaños, fecha de factura, `updatedOn` en frontmatter), pásales `timeZone: 'UTC'` al formatearlas para evitar que usuarios en América las vean un día antes.
- Reutiliza las instancias de `Intl.DateTimeFormat` y `Intl.NumberFormat` fuera de bucles: crear el formateador es mucho más costoso que llamar `.format()`.
- Nunca sumes `24 * 60 * 60 * 1000` asumiendo que un día local siempre tiene 24 horas: los cambios de horario de verano (DST) producen días de 23 o 25 horas.

## Errores comunes

```js
// Bad: off-by-one day bug in negative UTC offsets (UTC-5 renders December 17)
new Date('2026-12-18').toLocaleDateString('es-ES', { dateStyle: 'long' });

// Good: explicit UTC timezone for date-only values
new Date('2026-12-18').toLocaleDateString('es-ES', {
	dateStyle: 'long',
	timeZone: 'UTC',
});
```

```js
// Bad: mutates the original Date argument in place
function nextWeek(date) {
	date.setDate(date.getDate() + 7);
	return date;
}

// Good: clone before mutating
function nextWeek(date) {
	const result = new Date(date.getTime());
	result.setUTCDate(result.getUTCDate() + 7);
	return result;
}
```

```js
// Bad: months are 0-indexed in Date constructor (12 overflows to January 2027)
const christmas = new Date(2026, 12, 25);

// Good: ISO string or explicit 0-based index clearly documented
const christmas = new Date('2026-12-25T00:00:00Z');
```

## Seguridad y rendimiento

- **Consistencia cliente/servidor (hydration mismatch)**: formatear `new Date()` sin un `locale` y `timeZone` explícitos en SSR (Astro, Next.js, Nuxt) produce distinto texto en el servidor (UTC) y en el cliente (hora local).
- **Validar fechas parseadas**: `new Date('texto-invalido')` no lanza error; devuelve un objeto `Date` cuyo `Number.isNaN(date.getTime())` es `true`. Compruébalo siempre antes de operar.

## Al revisar código de IA

- [ ] ¿Formatea una fecha `'YYYY-MM-DD'` sin `timeZone: 'UTC'`, provocando el bug del día anterior en América?
- [ ] ¿Muta un objeto `Date` recibido como argumento con `.setDate()` / `.setHours()`?
- [ ] ¿Usa `new Date(2026, 12, 1)` olvidando que enero es `0`?
- [ ] ¿Instala `moment.js` (obsoleto y pesado) para formatear una fecha o moneda que `Intl` resuelve nativamente?
- [ ] ¿Recrea `new Intl.DateTimeFormat(...)` dentro de un `.map()` de cientos de filas?

## Referencias

- [MDN: Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- [MDN: Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)
- [MDN: Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal)
