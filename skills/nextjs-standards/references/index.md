# Eskala Book — Índice de reglas de Next.js

> Generado automáticamente desde `src/content/notes/nextjs/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Cache Components y use cache](rules/cache-components.md): El modelo de caché de Next.js 16, dinámico por defecto y caché explícito con use cache, cacheLife y Suspense, más la equivalencia con el modelo anterior.
- [Metadata, SEO y Open Graph](rules/metadata-y-seo.md): Cómo definir metadatos estáticos y dinámicos, evitar consultas duplicadas, generar imágenes Open Graph, sitemap y robots, y añadir datos estructurados JSON-LD de forma segura.
- [Rutas, layouts y navegación](rules/rutas-layouts-y-navegacion.md): Cómo las carpetas de app/ definen rutas, qué archivos especiales existen, cómo funcionan los layouts persistentes, params asíncronos, Link y el prefetch.
- [Server Actions y formularios](rules/server-actions-y-formularios.md): Cómo funcionan las Server Actions en Next.js, qué devuelve cada respuesta, el despacho secuencial, la validación con errores como valor y qué revalidar tras mutar.
- [Imágenes, fuentes y scripts](rules/imagenes-fuentes-y-scripts.md): Cómo usar next/image, next/font y next/script para evitar saltos de diseño y bloqueos, qué cambió en los valores por defecto de imágenes en Next.js 16 y cómo cargar bajo demanda.
- [Revalidación y etiquetas de caché](rules/revalidacion-y-tags.md): Cómo invalidar datos cacheados por tiempo o bajo demanda con cacheTag, updateTag, revalidateTag, revalidatePath y refresh, y cuál elegir en cada caso.
- [Route Handlers, Proxy y tareas en segundo plano](rules/route-handlers-y-proxy.md): Cuándo usar un Route Handler en lugar de una Server Action, cómo cachear un GET, qué es Proxy (antes middleware), sus límites y cuándo usar after().
- [Server y Client Components en Next.js](rules/server-y-client-components.md): Qué cambia en Next.js respecto al modelo de React, cómo viajan las props en el RSC Payload, dónde poner providers y qué variables de entorno llegan al navegador.
- [Datos y streaming](rules/datos-y-streaming.md): Cómo obtener datos en Server Components, evitar cascadas con peticiones en paralelo y React.cache, y mostrar la página por partes con loading.tsx y Suspense.
- [Errores, testing y despliegue](rules/errores-testing-y-despliegue.md): Cómo manejar errores esperados e inesperados con error.tsx y not-found, qué probar y con qué herramientas, y qué revisar antes de producción, incluyendo el análisis del bundle y el autoalojamiento.
- [Seguridad y autenticación](rules/seguridad-y-autenticacion.md): Dónde comprobar la sesión en Next.js, cómo estructurar una capa de acceso a datos con DTOs, qué protege el framework y qué debes hacer tú, y cómo manejar variables de entorno y CSP.
- [Static shell, PPR y navegación instantánea](rules/static-shell-y-navegacion-instantanea.md): Qué entra en el static shell, cómo empujar los accesos dinámicos hacia abajo, qué validan los insights de navegación instantánea y cómo funciona el prefetch parcial.
