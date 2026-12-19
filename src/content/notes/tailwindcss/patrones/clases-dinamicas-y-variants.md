---
title: Clases dinámicas, cn() y variantes
description: Composición segura con clsx + tailwind-merge, variantes tipadas y selectores de estado data-*, aria-*, group y has-[].
level: intermedio
tags: [tailwind, cn, tailwind-merge, clsx, variantes, estados]
updatedOn: 2026-12-18
order: 2
---

## Qué es

Cuando un componente reutilizable acepta `className` para personalizarlo desde fuera (`<Button className="px-6 bg-emerald-600" />`), concatenar strings simples produce **conflictos de clases** (`px-4 px-6`). El helper estándar **`cn()`** (`clsx` + `tailwind-merge`) resuelve esos conflictos de forma determinista y permite componer variantes limpias.

## Cómo funciona

En CSS, si un elemento tiene `class="p-4 p-6"`, no gana la última que escribiste en el HTML sino la última que aparezca en el archivo CSS compilado. `tailwind-merge` entiende los grupos de utilidades de Tailwind y elimina la clase desplazada (`p-4`) dejando solo `p-6`.

```mermaid
flowchart TD
  I["className base: 'px-4 bg-surface'<br/>+ override: 'px-6 bg-accent'"] --> M{"¿Cómo se combinan?"}
  M -- "Template string o solo clsx" --> ERR["'px-4 px-6 bg-surface bg-accent'<br/>→ orden impredecible en CSS"]:::err
  M -- "cn() (clsx + tailwind-merge)" --> OK["'px-6 bg-accent'<br/>→ override determinista"]:::ok
  I -. "Estados en HTML" .-> S["data-[state=open]:* / aria-[current=page]:*"]:::info
```

## Uso correcto

Helper `cn()` mínimo y reutilizable en `src/lib/cn.ts` (o `src/utils/cn.ts`):

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
```

Uso en un componente con variantes tipadas (con `Record` o `cva`) donde el consumidor puede sobreescribir padding o color sin usar `!important`:

```tsx
import { cn } from '@/lib/cn';

const sizeClasses = {
	sm: 'h-8 px-3 text-xs',
	md: 'h-10 px-4 text-sm',
} as const;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	size?: keyof typeof sizeClasses;
};

export function Button({ size = 'md', className, ...props }: ButtonProps) {
	return (
		<button
			type="button"
			className={cn(
				'inline-flex items-center justify-center rounded-md font-medium transition-colors',
				sizeClasses[size],
				className,
			)}
			{...props}
		/>
	);
}
```

## Ejemplo real

Usar variantes de estado nativas (`data-*`, `aria-*`, `group`, `has-[...]`) para estilizar componentes interactivos sin escribir ternarios confusos en JavaScript:

```html
<nav aria-label="Principal">
	<a
		href="/docs"
		aria-current="page"
		class="text-muted hover:text-foreground aria-[current=page]:bg-surface-raised aria-[current=page]:text-foreground rounded-md px-3 py-2 text-sm transition-colors"
	>
		Documentación
	</a>
</nav>

<label
	class="border-border has-[:focus-visible]:border-foreground flex items-center gap-3 rounded-lg border p-3"
>
	<input type="checkbox" class="peer size-4" />
	<span class="peer-checked:line-through peer-checked:opacity-60">Completar tarea</span>
</label>
```

## Buenas prácticas

- Usa **`cn()` (`clsx` + `tailwind-merge`)** en componentes reutilizables que acepten `className` o `class` externo; no hace falta envolver cada `<div>` estático que no recibe overrides.
- Modela variantes finitas con un diccionario `as const` / `Record<Variant, string>` o con `cva` (_class-variance-authority_) cuando el componente tenga múltiples ejes (por ejemplo `variant` × `size`).
- Estiliza estados de UI directamente desde atributos semánticos (`aria-[current=page]:*`, `aria-expanded:*`, `data-[state=open]:*`, `disabled:*`, `invalid:*`) en lugar de ternarios anidados en JS.
- Usa `group` / `group/nombre` (grupos nombrados) cuando anides componentes con `group-hover:` para que el hover del hijo no active estilos del padre por accidente.
- Si defines tokens personalizados en `@theme` con nombres ambiguos para `tailwind-merge` (por ejemplo `text-body` frente a `text-danger`), configura `extendTailwindMerge` o evita mezclar prefijos ambiguos.

## Errores comunes

```tsx
// Bad: plain string concatenation leaves conflicting classes (px-4 and px-8) competing unpredictably
function Card({ className }: { className?: string }) {
	return <div className={`rounded-xl p-4 ${className ?? ''}`} />;
}

// Good: cn() resolves conflicts cleanly so <Card className="p-8" /> outputs only p-8
function Card({ className }: { className?: string }) {
	return <div className={cn('rounded-xl p-4', className)} />;
}
```

```tsx
// Bad: nested ternary soup for every state instead of semantic attributes and maps
className={isActive ? (isDisabled ? 'opacity-40 bg-zinc-800' : 'bg-white text-black') : 'bg-zinc-900'}

// Good: declarative state variants and explicit lookup
className={cn(
	'bg-surface-raised text-foreground disabled:opacity-40',
	'data-[active=true]:bg-foreground data-[active=true]:text-surface',
)}
```

## Seguridad y rendimiento

- `tailwind-merge` corre en runtime en el cliente (~7 KB gzip): es insignificante en componentes reutilizables, pero evita llamarlo miles de veces por frame en bucles de animaciones o tablas virtualizadas donde las clases son fijas.
- En listas grandes, recuerda usar **grupos nombrados** (`group/row` + `group-hover/row:opacity-100`) en lugar de `group` sin nombre para no acoplar contenedores anidados.

## Al revisar código de IA

- [ ] ¿Acepta `className` en un componente reutilizable y lo concatena con `` `... ${className}` `` sin `cn()` / `tailwind-merge`?
- [ ] ¿Escribe ternarios anidados ilegibles para estados que `disabled:*`, `aria-*:` o `data-[state=*]:*` resuelven declarativamente?
- [ ] ¿Anida dos `group` sin nombre, provocando que el hover de un elemento padre dispare efectos en hijos no relacionados?
- [ ] ¿Envuelve en `cn()` cadenas completamente estáticas sin props ni condiciones?

## Referencias

- [Tailwind CSS: Hover, focus, and other states](https://tailwindcss.com/docs/hover-focus-and-other-states)
- [tailwind-merge](https://github.com/dcastil/tailwind-merge)
