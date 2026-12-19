---
title: Cómo funciona y el scanner estático
description: Motor Oxide, análisis de texto en build time, por qué fallan las clases dinámicas concatenadas y @source.
level: fundamento
tags: [tailwind, scanner, oxide, clases-dinamicas, source]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Tailwind CSS **no ejecuta tu código JavaScript ni PHP** para saber qué clases usas. Su motor (Oxide en v4) escanea tus archivos como **texto plano** en tiempo de compilación y solo genera en el CSS final los nombres de clase completos que encuentra escritos literalmente.

## Cómo funciona

Si construyes un nombre de clase concatenando strings (`bg-${color}-500`), el scanner solo ve `bg-` y `-500`: ninguna clase coincide y ese estilo **nunca se genera en el CSS final**.

```mermaid
flowchart TD
  A["Archivos del proyecto<br/>(.astro, .tsx, .vue, .blade.php)"] --> B{"¿Clase escrita completa<br/>como texto estático?"}
  B -- "Sí: bg-emerald-500" --> OK["Oxide detecta el token<br/>y genera la regla CSS"]:::ok
  B -- "No: `bg-${color}-500`" --> ERR["No coincide ningún token<br/>→ estilo ausente en producción"]:::err
  A -. "Librería externa en node_modules" .-> S["Declarar con @source"]:::info
```

## Uso correcto

Mapear variantes dinámicas mediante un objeto cuyas cadenas contengan **clases completas**:

```ts
type BadgeTone = 'success' | 'warning' | 'danger';

const toneClasses: Record<BadgeTone, string> = {
	success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
	warning: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
	danger: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export function badgeClass(tone: BadgeTone): string {
	return `inline-flex items-center rounded-md border px-2 py-0.5 text-xs ${toneClasses[tone]}`;
}
```

## Ejemplo real

En Tailwind v4 el scanner detecta automáticamente todos los archivos del repositorio ignorando `.gitignore` y `node_modules`. Si consumes un paquete UI propio dentro de `node_modules` que contiene clases de Tailwind sin precompilar, inclúyelo explícitamente con `@source`:

```css
@import 'tailwindcss';
@source '../node_modules/@acme/ui-kit/dist';
```

Y si un valor viene de base de datos (por ejemplo, un color de marca elegido por el cliente), pásalo por una **Custom Property** en lugar de inventar clases en runtime:

```html
<div style="--brand-accent: #0f766e" class="border-l-4 border-(--brand-accent) pl-4">
	Contenido del tenant
</div>
```

## Buenas prácticas

- Escribe siempre **nombres de clase completos y literales** (`bg-red-500`, `grid-cols-3`), nunca fragmentos concatenados (`bg-${tone}-500` o `grid-cols-${count}`).
- Usa un diccionario tipado (`Record<Variant, string>`) para elegir entre un conjunto cerrado de estilos.
- Para valores verdaderamente dinámicos en runtime (colores del usuario, coordenadas), usa **Custom Properties** (`style="--bar-width: 64%"` + `w-(--bar-width)`).
- En monorepos o paquetes compartidos dentro de `node_modules`, declara `@source` explícitamente en tu CSS principal; evita `@source inline(...)` (safelist) salvo que sea estrictamente necesario.

## Errores comunes

```tsx
// Bad: dynamic string interpolation is invisible to Tailwind's static scanner
function Alert({ color }: { color: 'red' | 'green' }) {
	return <div className={`bg-${color}-500/10 text-${color}-400`}>Mensaje</div>;
}

// Good: static lookup map with complete class strings
const alertTones = {
	red: 'bg-red-500/10 text-red-400',
	green: 'bg-green-500/10 text-green-400',
} as const;

function Alert({ color }: { color: keyof typeof alertTones }) {
	return <div className={alertTones[color]}>Mensaje</div>;
}
```

```css
/* Bad: safelisting hundreds of utility classes bloats the CSS bundle */
@source inline('{hover:,focus:,}bg-{red,blue,green,yellow}-{100..900..100}');

/* Good: only map the exact finite variants your UI actually renders */
```

## Seguridad y rendimiento

- El CSS final de Tailwind suele pesar menos de 15 KB comprimido porque solo incluye utilidades usadas; abusar de safelists o valores arbitrarios innecesarios infla el archivo y empeora el render inicial.
- Si inyectas un valor dinámico en `style="--brand: ..."`, valídalo antes en el servidor (por ejemplo contra un regex de color hex) para evitar inyección de propiedades CSS.

## Al revisar código de IA

- [ ] ¿Construye clases con interpolación de strings (`bg-${color}-500`, `col-span-${n}`, `text-${size}`)?
- [ ] ¿Añade `@source inline(...)` o `safelist` gigante en lugar de un mapa de clases literales?
- [ ] ¿Crea un `tailwind.config.js` con `content: [...]` en un proyecto Tailwind v4 donde ya es automático?
- [ ] ¿Usa un valor de base de datos sin validar dentro de `style="..."`?

## Referencias

- [Tailwind CSS: Detecting classes in source files](https://tailwindcss.com/docs/detecting-classes-in-source-files)
