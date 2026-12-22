# Metadata, SEO y Open Graph

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/metadata-y-seo/

## Buenas prácticas

- **Define `metadataBase`** en el layout raíz para que las URLs relativas de canonical y Open Graph se resuelvan bien.
- **Usa `title.template`** para un patrón común y deja que cada página aporte solo su título.
- **Memoiza la consulta** compartida entre `generateMetadata` y la página con `React.cache` (o `use cache`) para no repetirla.
- **Prefiere los archivos especiales** (`opengraph-image`, `icon`, `sitemap`, `robots`) a mantener URLs de imágenes a mano.
- **Escribe un título y una descripción únicos por página** y un `canonical` en las que tienen variantes de URL.
- **Valida el JSON-LD** con la prueba de resultados enriquecidos de Google o el validador de schema.org.
- **Con Cache Components**, cachea con `use cache` los datos externos de `generateMetadata`; si los metadatos necesitan datos de petición, la página debe marcarse como dinámica en lugar de envolver la función en `<Suspense>`.

## Seguridad y rendimiento

- **El JSON-LD y cualquier HTML inyectado con `dangerouslySetInnerHTML` es superficie de XSS**: escapa o sanea el contenido que venga de usuarios o de un CMS.
- **`generateMetadata` con consultas lentas** retrasa los metadatos que ven los bots (que esperan al final); cachea o memoiza.
- **Imágenes OG generadas en cada petición** consumen CPU: cachéalas o hazlas estáticas si el contenido no cambia.
- **No filtres datos privados** en metadatos: son públicos y los indexan los buscadores.

## Checklist de revisión

- [ ] ¿El layout raíz define `metadataBase` y una plantilla de título?
- [ ] ¿Cada página dinámica tiene `generateMetadata` con título y descripción propios?
- [ ] ¿La consulta de `generateMetadata` se repite en la página sin `React.cache`?
- [ ] ¿El JSON-LD escapa `<`?
- [ ] ¿Se accede a `params` o `id` de forma síncrona en imágenes, iconos o sitemaps?
- [ ] ¿Se escriben etiquetas `<meta>` a mano en lugar de usar la Metadata API?
