---
title: Errores, testing y despliegue
description: Cómo manejar errores esperados e inesperados con error.tsx y not-found, qué probar y con qué herramientas, y qué revisar antes de producción, incluyendo el análisis del bundle y el autoalojamiento.
level: intermedio
tags: [errores, testing, bundle, despliegue, turbopack, produccion]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Esta nota agrupa lo que separa una app que funciona de una lista para producción: **errores con una UI de recuperación**, **pruebas** adecuadas al modelo de Server Components y una **lista de comprobación** antes de desplegar.

## Cómo funciona

Next.js separa los errores en dos categorías:

- **Esperados** (validación de un formulario, una petición que falla): forman parte del flujo normal. Se **devuelven como valor** (`useActionState`) o se manejan en el Server Component, sin `try/catch` ni lanzar.
- **Inesperados** (bugs): se **lanzan** y los captura el _error boundary_ más cercano.

```mermaid
flowchart TD
  E["Error inesperado en render"] --> S{"¿Hay error.tsx<br/>en el segmento?"}
  S -->|"sí"| A["Muestra error.tsx<br/>(retry para reintentar)"]
  S -->|"no, sube al padre"| P["error.tsx del padre"]
  P -->|"fallo en el layout raíz"| G["global-error.tsx<br/>(define html y body)"]
```

- `error.tsx` es un **Client Component** que recibe `error` y **`retry`**. `retry()` vuelve a pedir y renderizar los hijos del boundary; `reset()` solo limpia el estado de error **sin volver a pedir** los datos, y se reserva a casos concretos.
- `notFound()` junto con `not-found.tsx` muestra el 404 de un segmento.
- `catchError` (de `next/error`, estable desde 16.3) crea _error boundaries_ a nivel de componente.
- Los boundaries **no capturan errores en manejadores de eventos ni en código asíncrono**: captúralos y guárdalos en estado.

## Uso correcto

```tsx
// app/dashboard/error.tsx
'use client';

import { useEffect } from 'react';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
	useEffect(() => {
		reportError(error); // send to your error tracking service
	}, [error]);

	return (
		<div role="alert">
			<h2>Algo salió mal</h2>
			<button type="button" onClick={() => retry()}>
				Reintentar
			</button>
		</div>
	);
}
```

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await getPost(slug);
	if (!post) notFound();

	return <h1>{post.title}</h1>;
}
```

```tsx
// app/global-error.tsx (replaces the root layout when it fails)
'use client';

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
	return (
		<html lang="es">
			<body>
				<h2>Algo salió mal</h2>
				<button type="button" onClick={() => retry()}>
					Reintentar
				</button>
			</body>
		</html>
	);
}
```

## Ejemplo real

Una **lista de comprobación antes de producción**. Ejecuta `next build` y `next start` en local para medir en condiciones reales:

```bash
# Type check and lint run separately: Next.js 16 removed `next lint` and `next build` no longer lints
pnpm exec tsc --noEmit
pnpm exec biome check .   # or ESLint, whichever the project uses

pnpm build
pnpm start

# Analyze the bundle (Turbopack, Next.js 16.1+)
pnpm exec next analyze
```

## Buenas prácticas

- **Pon varios `error.tsx`** en segmentos independientes: un fallo en el panel no tumba la navegación.
- **Añade `global-error.tsx` y `not-found.tsx`** en producción, con UI accesible (`role="alert"`, botón de reintento).
- **Reporta los errores** a un servicio de seguimiento desde `error.tsx`.
- **Prefiere pruebas E2E** (Playwright, Cypress) para Server Components `async`: algunas herramientas de pruebas unitarias aún no los soportan por completo. Reserva Vitest o Jest para utilidades y componentes síncronos.
- **Ejecuta lint y tipos en CI por separado**: `next build` ya no lintea.
- **Analiza el bundle** con `next analyze` (Turbopack) o `@next/bundle-analyzer` (webpack) antes de añadir dependencias pesadas.
- **Mide con Lighthouse en incógnito** y con datos reales (`useReportWebVitals`), no solo con pruebas sintéticas.
- **Añade `instrumentation.ts`** y OpenTelemetry para observar el servidor.
- **Despliega con rolling updates** si hay usuarios en medio de una mutación (ver [Server Actions](/nextjs/servidor/server-actions-y-formularios/)).

## Errores comunes

```tsx
// Bad: throwing for an expected validation error
if (!title) throw new Error('El título es obligatorio');

// Good: return it as state
if (!title) return { message: 'El título es obligatorio' };
```

```tsx
// Bad: expecting an error boundary to catch an error in an event handler
<button onClick={() => { throw new Error('boom'); }}>Guardar</button>

// Good: catch it and store it in state
const [error, setError] = useState<unknown>(null);
const handleClick = () => {
	try {
		save();
	} catch (reason) {
		setError(reason);
	}
};
```

```json
// Bad: forcing webpack options while Turbopack is the default, `next build` fails
// "build": "next build"   (with a custom webpack config)

// Good: migrate the config, or opt out explicitly
// "build": "next build --webpack"
```

## Seguridad y rendimiento

- **Requisitos de Next.js 16**: Node.js 20.9 o superior, TypeScript 5.1 o superior y navegadores modernos (Chrome, Edge y Firefox 111+, Safari 16.4+).
- **Turbopack es el bundler por defecto** en `next dev` y `next build`. Una config de `webpack` personalizada hace fallar el build: migra o usa `--webpack`.
- **Autoalojamiento con varias instancias**: comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` y usa un _cache handler_ compartido si necesitas caché e invalidación coordinadas.
- **Exportación estática** no admite `use cache`: requiere un servidor Node.js, un contenedor Docker o un adaptador de plataforma.
- **No muestres el mensaje original del error en producción**: Next.js lo sustituye por uno genérico con un `digest` para correlacionarlo con los logs del servidor.
- **Las variables `NEXT_PUBLIC_` se fijan en el build**: construir una vez y promocionar entre entornos no cambia su valor.

## Al revisar código de IA

- [ ] ¿Hay `error.tsx`, `global-error.tsx` y `not-found.tsx`, y reportan el error?
- [ ] ¿Se lanzan errores para validaciones esperadas en lugar de devolverlos?
- [ ] ¿Se confía en un error boundary para errores en manejadores de eventos?
- [ ] ¿Se prueban Server Components `async` con pruebas unitarias que no los soportan?
- [ ] ¿El proyecto ejecuta lint y tipos en CI, o confía en `next build`?
- [ ] ¿Hay `next lint`, `--turbopack` en los scripts o una config de webpack sin necesidad?

## Referencias

- [Error handling](https://nextjs.org/docs/app/getting-started/error-handling)
- [error.js](https://nextjs.org/docs/app/api-reference/file-conventions/error)
- [Testing](https://nextjs.org/docs/app/guides/testing)
- [Production checklist](https://nextjs.org/docs/app/guides/production-checklist)
- [Package bundling](https://nextjs.org/docs/app/guides/package-bundling)
- [Self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
