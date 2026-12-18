---
title: Rendimiento web y caché
description: Core Web Vitals (LCP, INP, CLS), cabeceras de caché HTTP y decisiones prácticas de complejidad algorítmica.
level: intermedio
tags: [rendimiento, web-vitals, cache, http, complejidad]
updatedOn: 2026-12-18
order: 2
---

## Qué es

El **rendimiento web** mide qué tan rápido carga, responde y se estabiliza una aplicación para un usuario real. Se resume en tres métricas clave (**Core Web Vitals**), una buena estrategia de **caché HTTP** y evitar cuellos de botella de CPU o red (como N+1 o bucles cuadráticos).

## Cómo funciona

Google y los navegadores miden la experiencia real de usuario con tres indicadores:

- **LCP (Largest Contentful Paint)** `<= 2.5s`: cuánto tarda en pintarse el elemento principal visible (imagen hero o titular).
- **INP (Interaction to Next Paint)** `<= 200ms`: cuánto tarda la interfaz en responder visualmente tras un clic, toque o tecla (sustituyó a FID).
- **CLS (Cumulative Layout Shift)** `<= 0.1`: cuánto salta el diseño inesperadamente mientras cargan imágenes, fuentes o bloques dinámicos.

```mermaid
flowchart TD
  A["Petición del navegador"] --> B{"¿Caché válida?"}
  B -- "Hit (max-age / immutable)" --> C["0 ms de red (desde navegador o CDN)"]:::ok
  B -- "Stale con ETag" --> D{"¿Cambió en el servidor?"}
  D -- "No" --> E["304 Not Modified (sin cuerpo)"]:::info
  D -- "Sí" --> F["200 OK + nueva versión"]
  B -- "Miss" --> F
```

## Uso correcto

Configurar cabeceras `Cache-Control` según la naturaleza del recurso:

```http
# Hashed static assets (/_astro/app.a1b2c3.js): cache for 1 year without revalidation
Cache-Control: public, max-age=31536000, immutable

# HTML pages or semi-dynamic responses: fast CDN + background refresh
Cache-Control: public, max-age=60, stale-while-revalidate=600

# Private user data (profile, billing, tokens): never store in shared proxies/CDNs
Cache-Control: private, no-store
```

Y evitar CLS y mejorar LCP directamente en el HTML:

```html
<!-- LCP image: explicit dimensions prevent CLS; high priority speeds up discovery -->
<img
	src="/hero.webp"
	alt="Arquitectura del sistema"
	width="1200"
	height="630"
	fetchpriority="high"
	decoding="async"
/>

<!-- Below-the-fold images: lazy load so they don't compete with LCP -->
<img src="/diagram.webp" alt="Flujo" width="800" height="450" loading="lazy" decoding="async" />
```

## Ejemplo real

Eliminar un cuello de botella **O(n²)** típico al cruzar dos listas grandes (pedidos y usuarios) convirtiéndolo a **O(n)** con un índice `Map`:

```ts
// Build lookup once: O(m)
const userById = new Map(users.map((user) => [user.id, user]));

// Enrich orders in a single pass: O(n)
const enriched = orders.map((order) => ({
	...order,
	customer: userById.get(order.userId) ?? null,
}));
```

## Buenas prácticas

- **Mide antes de optimizar**: usa DevTools (Performance / Network), Lighthouse y métricas de usuarios reales (RUM) antes de reescribir código a ciegas.
- Reserva siempre `width` y `height` (o `aspect-ratio`) en imágenes, vídeos e iframes para mantener CLS en `0`.
- Nunca pongas `loading="lazy"` en la imagen principal visible arriba del pliegue (empeora el LCP).
- Sirve imágenes en formatos modernos (`WebP` / `AVIF`) y fuentes self-hosted con `font-display: swap`.
- Reduce el JavaScript en el hilo principal: divide código pesado con `import()` dinámico y evita trabajo síncrono largo durante eventos de clic o escritura (protege el INP).

## Errores comunes

```html
<!-- Bad: lazy loading the hero image delays LCP; missing dimensions cause CLS -->
<img src="/hero.png" loading="lazy" alt="Portada" />

<!-- Good: eager + high fetchpriority + explicit dimensions -->
<img src="/hero.webp" width="1200" height="630" fetchpriority="high" alt="Portada" />
```

```http
# Bad: caching an authenticated API response with "public" leaks data between CDN users
Cache-Control: public, max-age=300

# Good: private user responses must never be cached by shared CDNs
Cache-Control: private, no-store
```

## Seguridad y rendimiento

- **Caché compartida con datos privados**: marcar como `public` una respuesta que depende de cookies o `Authorization` puede servir la cuenta de un usuario a otro desde el CDN.
- **Invalidación de caché**: usa hashes en el nombre del archivo (`app.8f3a1c.js`) para poder usar `immutable` sin preocuparte de que los clientes queden atrapados en una versión vieja.

## Al revisar código de IA

- [ ] ¿Se añade `loading="lazy"` indiscriminadamente a la imagen hero o principal?
- [ ] ¿Hay imágenes sin `width`/`height` ni `aspect-ratio` que provocarán saltos de layout (CLS)?
- [ ] ¿Hay búsquedas `.find()` o `.includes()` dentro de un `.map()` o `.filter()` sobre listas que pueden crecer?
- [ ] ¿Se cachean respuestas privadas sin `private, no-store` o sin `Vary` adecuado?

## Referencias

- [web.dev: Core Web Vitals](https://web.dev/articles/vitals)
- [MDN: HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching)
