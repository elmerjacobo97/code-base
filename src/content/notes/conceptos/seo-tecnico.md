---
title: SEO técnico
description: Renderizado, metadatos esenciales, URLs canónicas, sitemaps, robots.txt y datos estructurados JSON-LD.
level: fundamento
tags: [seo, metadatos, json-ld, canonical, sitemap]
updatedOn: 2026-12-18
order: 3
---

## Qué es

El **SEO técnico** garantiza que buscadores y motores de IA puedan **descubrir, rastrear, renderizar e indexar** tus páginas sin ambigüedad. No trata de trucos de palabras clave, sino de estructura HTML correcta, URLs limpias, metadatos precisos y tiempos de respuesta rápidos.

## Cómo funciona

Cuando un crawler visita una URL sigue una tubería fija: consulta `robots.txt`, descarga el HTML inicial, resuelve la URL canónica y extrae título, descripción, encabezados y datos estructurados (`JSON-LD`). Si el contenido solo aparece tras ejecutar JavaScript pesado (CSR puro), el rastreo es más lento y propenso a indexar páginas vacías o sin metadatos sociales.

```mermaid
flowchart TD
  A["Crawler solicita URL"] --> B{"robots.txt permite?"}
  B -- "Disallow" --> X["No rastrea"]:::err
  B -- "Allow" --> C["Descarga HTML (SSG / SSR ideal)"]
  C --> D{"¿noindex o canonical externa?"}
  D -- "Sí" --> Y["No indexa esta URL"]:::info
  D -- "No" --> E["Indexa contenido + JSON-LD + OG"]:::ok
```

## Uso correcto

Bloque mínimo de metadatos en `<head>` por cada página indexable:

```html
<title>Eloquent y relaciones — Code Base</title>
<meta
	name="description"
	content="Modelos modernos en Laravel, casts, eager loading y prevención del problema N+1."
/>
<link rel="canonical" href="https://codebase.elmerjacobo.dev/laravel/base-de-datos/eloquent/" />

<!-- Open Graph / social previews -->
<meta property="og:type" content="article" />
<meta property="og:title" content="Eloquent y relaciones — Code Base" />
<meta property="og:description" content="Modelos modernos en Laravel y prevención de N+1." />
<meta
	property="og:url"
	content="https://codebase.elmerjacobo.dev/laravel/base-de-datos/eloquent/"
/>
<meta
	property="og:image"
	content="https://codebase.elmerjacobo.dev/og/laravel/base-de-datos/eloquent.png"
/>
```

## Ejemplo real

Datos estructurados **JSON-LD** para un artículo técnico (`TechArticle`), legible por buscadores y sistemas de IA sin ensuciar el HTML visible:

```html
<script type="application/ld+json">
	{
		"@context": "https://schema.org",
		"@type": "TechArticle",
		"headline": "Eloquent y relaciones",
		"description": "Modelos modernos en Laravel, casts, eager loading y prevención de N+1.",
		"dateModified": "2026-12-18T00:00:00.000Z",
		"author": {
			"@type": "Person",
			"name": "Elmer Jacobo",
			"url": "https://elmerjacobo.dev"
		}
	}
</script>
```

## Buenas prácticas

- **SSG o SSR para páginas públicas**: contenido de marketing, blogs, documentación y catálogos debe llegar ya renderizado en el HTML inicial con semántica limpia (`<main>`, `<article>`, `<time datetime>`). A diferencia de Googlebot, la mayoría de bots y fetchers de LLMs **no ejecutan JavaScript**.
- Un único `<h1>` claro por página y jerarquía de encabezados ordenada (`h1` → `h2` → `h3`), sin saltar niveles solo por tamaño visual.
- Mantén una política coherente de barras finales (`trailingSlash`) y redirige `http://` y `www` hacia una sola URL canónica (`301`).
- Marca las páginas 404, resultados de búsqueda internos y paneles privados con `<meta name="robots" content="noindex" />` (y devuelve código HTTP `404` real, no `200`).
- Genera `sitemap.xml` y `robots.txt` de forma automática en el build, definiendo una política explícita para bots de IA (distinguiendo crawlers de búsqueda/cita como `OAI-SearchBot` o `PerplexityBot` de bots de entrenamiento como `GPTBot` o `CCBot`).
- En sitios de documentación, blogs técnicos o producto, expón `/llms.txt` (índice estructurado según [llmstxt.org](https://llmstxt.org)) y datos estructurados JSON-LD con atribución y frescura (`author`, `publisher`, `datePublished`, `dateModified`, `sameAs`).

## Errores comunes

```html
<!-- Bad: relative canonical or og:image URLs (scrapers and bots require absolute HTTPS URLs) -->
<link rel="canonical" href="/laravel/eloquent/" />
<meta property="og:image" content="/og/eloquent.png" />

<!-- Good: absolute URLs built from the configured site origin -->
<link rel="canonical" href="https://codebase.elmerjacobo.dev/laravel/base-de-datos/eloquent/" />
<meta
	property="og:image"
	content="https://codebase.elmerjacobo.dev/og/laravel/base-de-datos/eloquent.png"
/>
```

```html
<!-- Bad: using robots.txt Disallow expecting a page to disappear from Google -->
<!-- If other sites link to it, Google can still index the URL without crawling it -->

<!-- Good: allow crawling and serve a noindex meta tag or X-Robots-Tag header -->
<meta name="robots" content="noindex" />
```

## Seguridad y rendimiento

- **Soft 404**: devolver HTTP `200 OK` con un mensaje "Página no encontrada" hace que el buscador desperdicie presupuesto de rastreo e indexe errores. Devuelve siempre `404` o `410`.
- **Escapado en JSON-LD**: si generas JSON-LD dinámico con datos de usuario o títulos con `</script>`, escapa `<` como `\u003c` para evitar cerrar la etiqueta `<script>` (XSS).

## Al revisar código de IA

- [ ] ¿Todas las páginas comparten el mismo `<title>` o `<meta name="description">` genérico?
- [ ] ¿El `canonical` o `og:image` usa rutas relativas en lugar de URLs absolutas?
- [ ] ¿Falta `noindex` en la página `404` o en entornos de staging/preview?
- [ ] ¿Se usan `<div>` o `<span>` con `onClick` en lugar de `<a href>` reales para la navegación (los crawlers no siguen `onClick`)?
- [ ] ¿El contenido público depende de CSR puro (dejando un HTML vacío para bots de IA que no ejecutan JS)?
- [ ] ¿`robots.txt` bloquea o permite bots de IA por accidente sin distinguir búsqueda/cita frente a entrenamiento, o falta `/llms.txt` en un sitio de documentación/producto?

## Referencias

- [Google Search Central: SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Schema.org: TechArticle](https://schema.org/TechArticle)
- [llms.txt specification](https://llmstxt.org)
