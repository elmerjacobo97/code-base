# SEO técnico

Referencia: https://codebase.elmerjacobo.dev/conceptos/seo-tecnico/

## Buenas prácticas

- **SSG o SSR para páginas públicas**: contenido de marketing, blogs, documentación y catálogos debe llegar ya renderizado en el HTML inicial con semántica limpia (`<main>`, `<article>`, `<time datetime>`). A diferencia de Googlebot, la mayoría de bots y fetchers de LLMs **no ejecutan JavaScript**.
- Un único `<h1>` claro por página y jerarquía de encabezados ordenada (`h1` → `h2` → `h3`), sin saltar niveles solo por tamaño visual.
- Mantén una política coherente de barras finales (`trailingSlash`) y redirige `http://` y `www` hacia una sola URL canónica (`301`).
- Marca las páginas 404, resultados de búsqueda internos y paneles privados con `<meta name="robots" content="noindex" />` (y devuelve código HTTP `404` real, no `200`).
- Genera `sitemap.xml` y `robots.txt` de forma automática en el build, definiendo una política explícita para bots de IA (distinguiendo crawlers de búsqueda/cita como `OAI-SearchBot` o `PerplexityBot` de bots de entrenamiento como `GPTBot` o `CCBot`).
- En sitios de documentación, blogs técnicos o producto, expón `/llms.txt` (índice estructurado según [llmstxt.org](https://llmstxt.org)) y datos estructurados JSON-LD con atribución y frescura (`author`, `publisher`, `datePublished`, `dateModified`, `sameAs`).

## Seguridad y rendimiento

- **Soft 404**: devolver HTTP `200 OK` con un mensaje "Página no encontrada" hace que el buscador desperdicie presupuesto de rastreo e indexe errores. Devuelve siempre `404` o `410`.
- **Escapado en JSON-LD**: si generas JSON-LD dinámico con datos de usuario o títulos con `</script>`, escapa `<` como `\u003c` para evitar cerrar la etiqueta `<script>` (XSS).

## Checklist de revisión

- [ ] ¿Todas las páginas comparten el mismo `<title>` o `<meta name="description">` genérico?
- [ ] ¿El `canonical` o `og:image` usa rutas relativas en lugar de URLs absolutas?
- [ ] ¿Falta `noindex` en la página `404` o en entornos de staging/preview?
- [ ] ¿Se usan `<div>` o `<span>` con `onClick` en lugar de `<a href>` reales para la navegación (los crawlers no siguen `onClick`)?
- [ ] ¿El contenido público depende de CSR puro (dejando un HTML vacío para bots de IA que no ejecutan JS)?
- [ ] ¿`robots.txt` bloquea o permite bots de IA por accidente sin distinguir búsqueda/cita frente a entrenamiento, o falta `/llms.txt` en un sitio de documentación/producto?
