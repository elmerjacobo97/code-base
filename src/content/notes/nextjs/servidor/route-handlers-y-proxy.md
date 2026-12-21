---
title: Route Handlers, Proxy y tareas en segundo plano
description: Cuándo usar un Route Handler en lugar de una Server Action, cómo cachear un GET, qué es Proxy (antes middleware), sus límites y cuándo usar after().
level: intermedio
tags: [route-handlers, proxy, middleware, webhooks, after]
updatedOn: 2026-12-21
order: 2
---

## Qué es

- Un **Route Handler** es un endpoint HTTP definido en `route.ts` con las APIs web estándar `Request` y `Response`. Es el equivalente de las API Routes del Pages Router.
- **Proxy** (`proxy.ts`) es código que se ejecuta **antes** de que una petición termine y puede redirigir, reescribir, modificar cabeceras o responder directamente. En Next.js 16 **`middleware` se renombró a `proxy`**; la función es la misma.
- **`after()`** programa trabajo que se ejecuta **después** de enviar la respuesta.

## Cómo funciona

- Un `route.ts` exporta una función por método HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`); otro método devuelve `405`. **No puede haber `route.ts` y `page.tsx` en el mismo segmento.**
- Los Route Handlers **no se cachean por defecto**. Con Cache Components, un `GET` sigue el mismo modelo que las páginas: se prerenderiza si no usa datos sin cachear ni APIs de petición, y puedes meter datos en el prerender con `use cache` en una **función auxiliar** (no directamente en el cuerpo del handler). La opción `dynamic` no se admite con Cache Components.
- **Proxy corre en el runtime Node.js** (el runtime `edge` no se admite; si lo necesitas, mantén `middleware`). Hay **un solo `proxy.ts`** por proyecto, en la raíz o en `src`. Las directivas `use cache` y `use server` **no tienen efecto** en Proxy, y las opciones de caché de `fetch` tampoco.

```mermaid
flowchart LR
  R["Petición"] --> P["proxy.ts<br/>(matcher)"]
  P -->|"redirige / reescribe / cabeceras"| X["Respuesta directa"]
  P -->|"NextResponse.next()"| H["page.tsx o route.ts"]
```

## Uso correcto

Un handler `GET` cacheado: la función auxiliar lleva `use cache`:

```ts
// app/api/products/route.ts
import { cacheLife } from 'next/cache';

export async function GET() {
	const products = await getProducts();
	return Response.json(products);
}

async function getProducts() {
	'use cache';
	cacheLife('hours');
	return db.product.findMany();
}
```

Un `proxy.ts` con `matcher`:

```ts
// proxy.ts
import { type NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
	// Optimistic check only: the real authorization lives next to the data
	if (!request.cookies.has('session')) {
		return NextResponse.redirect(new URL('/login', request.url));
	}
	return NextResponse.next();
}

export const config = {
	matcher: ['/dashboard/:path*'],
};
```

## Ejemplo real

Un webhook que **verifica la firma del proveedor** antes de actuar y deja el trabajo lento para después de responder:

```ts
// app/api/webhooks/payments/route.ts
import { after } from 'next/server';
import { verifySignature } from '@/lib/payments';
import { recordPayment, sendReceiptEmail } from '@/lib/billing';

export async function POST(request: Request) {
	const rawBody = await request.text(); // the signature covers the raw body
	const signature = request.headers.get('x-signature');

	if (!verifySignature(rawBody, signature)) {
		return Response.json({ message: 'Invalid signature' }, { status: 401 });
	}

	const event = JSON.parse(rawBody);
	await recordPayment(event); // must complete: do it before responding

	after(() => sendReceiptEmail(event)); // best effort, runs after the response

	return Response.json({ received: true });
}
```

## Buenas prácticas

- **Server Action para las mutaciones de tu propia UI; Route Handler** para webhooks, clientes externos, endpoints públicos o respuestas en streaming.
- **No llames a tus Route Handlers desde Server Components**: añade una petición de servidor sin necesidad; llama a la función de datos.
- **Valida y autentica en cada handler**: son endpoints públicos y la documentación los marca para auditar con especial cuidado.
- **Usa `redirects` de `next.config.ts` primero** para redirecciones simples; Proxy cuando necesites datos de la petición o lógica compleja.
- **Mantén Proxy ligero**: nada de consultas lentas. Sirve para cabeceras, reescrituras, redirecciones y comprobaciones **optimistas** (por ejemplo, ¿hay cookie de sesión?).
- **Divide la lógica de Proxy en módulos** y impórtalos desde el único `proxy.ts`.
- **Usa `after()` para trabajo que puede fallar** (logs, analítica). Para trabajo que **debe completarse** (emails, pagos) usa una cola o un job duradero: `after` no reintenta y se detiene si el servidor termina.
- **Prefiere el nombre `proxy`** (export con nombre) aunque uses export por defecto; el codemod `middleware-to-proxy` renombra archivo y función.

## Errores comunes

```ts
// Bad: Proxy as the only authorization layer
export function proxy(request: NextRequest) {
	if (request.cookies.has('session')) return NextResponse.next(); // anyone can forge a cookie name
	return NextResponse.redirect(new URL('/login', request.url));
}

// Good: Proxy as a cheap first filter, real verification in the data layer
```

```ts
// Bad: use cache inside the handler body
export async function GET() {
	'use cache';
	return Response.json(await db.product.findMany());
}

// Good: put the directive in a helper function (see above)
```

```ts
// Bad: reading the body twice, or parsing before verifying the signature
const event = await request.json();
verifySignature(JSON.stringify(event), signature);

// Good: read the raw text once, verify, then parse
```

## Seguridad y rendimiento

- **Todo Route Handler es una puerta de entrada**: valida entradas, autentica, limita la frecuencia y no devuelve registros enteros.
- **Proxy no es una solución completa de sesión ni de autorización**: no sustituye las comprobaciones junto a los datos. La excepción son las rutas **estáticas**: se generan en el build, sin sesión, así que una comprobación en la DAL no corre en cada petición y la documentación recomienda protegerlas con Proxy.
- **Un CSP con nonce exige renderizado dinámico**: Proxy lo genera por petición, y una página estática no puede llevarlo. Es un coste de rendimiento a sopesar.
- **Los webhooks necesitan idempotencia**: el proveedor reintenta, así que procesa cada evento una sola vez (por ejemplo, guardando su id).
- `after` corre en el mismo proceso y respeta `maxDuration`: no es una cola.

## Al revisar código de IA

- [ ] ¿Se usa un Route Handler para algo que una Server Action resolvía mejor, o al revés?
- [ ] ¿Los handlers validan entrada y autentican, o confían en quien llama?
- [ ] ¿El webhook verifica la firma sobre el cuerpo crudo antes de procesar?
- [ ] ¿Hay `middleware.ts` o `export function middleware` en un proyecto Next.js 16?
- [ ] ¿Proxy hace consultas lentas o actúa como única autorización?
- [ ] ¿Se usa `after()` para trabajo crítico que no debe perderse?

## Referencias

- [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Proxy](https://nextjs.org/docs/app/getting-started/proxy)
- [after](https://nextjs.org/docs/app/api-reference/functions/after)
- [Background jobs](https://nextjs.org/docs/app/guides/background-jobs)
- [Backend for Frontend](https://nextjs.org/docs/app/guides/backend-for-frontend)
