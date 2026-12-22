# Rendimiento web y caché

Referencia: https://codebase.elmerjacobo.dev/conceptos/rendimiento-web/

## Buenas prácticas

- **Mide antes de optimizar**: usa DevTools (Performance / Network), Lighthouse y métricas de usuarios reales (RUM) antes de reescribir código a ciegas.
- Reserva siempre `width` y `height` (o `aspect-ratio`) en imágenes, vídeos e iframes para mantener CLS en `0`.
- Nunca pongas `loading="lazy"` en la imagen principal visible arriba del pliegue (empeora el LCP).
- Sirve imágenes en formatos modernos (`WebP` / `AVIF`) y fuentes self-hosted con `font-display: swap`.
- Reduce el JavaScript en el hilo principal: divide código pesado con `import()` dinámico y evita trabajo síncrono largo durante eventos de clic o escritura (protege el INP).

## Seguridad y rendimiento

- **Caché compartida con datos privados**: marcar como `public` una respuesta que depende de cookies o `Authorization` puede servir la cuenta de un usuario a otro desde el CDN.
- **Invalidación de caché**: usa hashes en el nombre del archivo (`app.8f3a1c.js`) para poder usar `immutable` sin preocuparte de que los clientes queden atrapados en una versión vieja.

## Checklist de revisión

- [ ] ¿Se añade `loading="lazy"` indiscriminadamente a la imagen hero o principal?
- [ ] ¿Hay imágenes sin `width`/`height` ni `aspect-ratio` que provocarán saltos de layout (CLS)?
- [ ] ¿Hay búsquedas `.find()` o `.includes()` dentro de un `.map()` o `.filter()` sobre listas que pueden crecer?
- [ ] ¿Se cachean respuestas privadas sin `private, no-store` o sin `Vary` adecuado?
