# Server y Client Components en Next.js

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/server-y-client-components/

## Buenas prácticas

- **Server Component por defecto** y `'use client'` en el archivo más pequeño posible; no en layouts ni páginas enteras.
- **Pasa solo los campos que el cliente usa** (`post.likes`, no `post`): las props viajan en el RSC Payload y se ven en el navegador.
- **Renderiza los providers lo más abajo posible** y envolviendo `{children}`, no `<html>`: así Next.js puede optimizar las partes estáticas.
- **Marca los módulos del servidor con `import 'server-only'`** (y los del navegador con `client-only`): convierte un import equivocado en un error de build.
- **Envuelve librerías de terceros** que usan APIs de cliente sin `'use client'` en un archivo propio.
- **Para cargar un componente solo en el navegador** usa `next/dynamic` con `ssr: false` **dentro de un Client Component**; en un Server Component da error.

## Seguridad y rendimiento

- **Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador.** Next.js las **sustituye en el build** por su valor: cambiarlas después del build no surte efecto. Las demás se reemplazan por una cadena vacía en el cliente, así que un secreto filtrado "falla en silencio" en lugar de romper: no dependas de eso.
- Los Client Components **también se ejecutan en el servidor** (prerender), pero deben seguir las mismas suposiciones de seguridad que el código del navegador: nada privilegiado.
- **Funciones y clases** no pueden cruzar la frontera; las Server Functions sí.
- Cada `'use client'` innecesario **aumenta el JavaScript** que se descarga y se hidrata.

## Checklist de revisión

- [ ] ¿`'use client'` está en un layout o página entera?
- [ ] ¿Se pasa al cliente un registro completo en lugar de los campos que usa?
- [ ] ¿Hay módulos con secretos o acceso a base de datos sin `import 'server-only'`?
- [ ] ¿El provider envuelve `<html>` en lugar de `{children}`?
- [ ] ¿Se usa `ssr: false` en un Server Component?
- [ ] ¿Hay variables `NEXT_PUBLIC_` con valores que no deberían ser públicos?
