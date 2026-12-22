# Rutas, layouts y navegación

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/rutas-layouts-y-navegacion/

## Buenas prácticas

- **Usa `<Link>` para navegar** entre páginas: da prefetch, transición sin recarga y enlaces reales (clic derecho, rastreo, teclado). `useRouter` queda para navegación programática dentro de manejadores de eventos.
- **`await params` y `await searchParams`** y tipa con `PageProps`/`LayoutProps` en lugar de escribir los tipos a mano.
- **Pon `lang` en `<html>` del layout raíz**: lo exige la accesibilidad y el SEO.
- **Organiza sin tocar la URL** con `(grupos)` y `_carpetas`, y coloca junto a la ruta lo que solo ella usa.
- **Declara `generateStaticParams`** en rutas dinámicas con contenido conocido para prerenderizarlas, y un `loading.tsx` o `<Suspense>` en las que no.
- **Crea `default.tsx` en cada slot paralelo**; sin él, el build de Next.js 16 falla.
- **Desactiva el prefetch (`prefetch={false}`) solo con motivo**, por ejemplo en listas enormes de enlaces.

## Seguridad y rendimiento

- **Las carpetas `[param]` son entrada del usuario**: valida `params` y `searchParams` antes de usarlos en consultas o rutas de archivos.
- **Un layout no protege las páginas hijas**: no se vuelve a renderizar al navegar entre ellas, y el router renderiza cada segmento por separado. Haz la comprobación de acceso donde se leen los datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Un layout que lee datos no cacheados o APIs de petición **bloquea la navegación** y no cae al `loading.tsx` de su mismo segmento. Mueve ese acceso a un `<Suspense>` más abajo.

## Checklist de revisión

- [ ] ¿Se usa `<a href>` en lugar de `<Link>` para rutas internas?
- [ ] ¿`params` y `searchParams` se esperan con `await`, o se accede a ellos de forma síncrona?
- [ ] ¿Hay `redirect()` o `notFound()` dentro de un `try/catch`?
- [ ] ¿La autorización se hace en un layout en lugar de junto a los datos?
- [ ] ¿Los slots paralelos tienen `default.tsx`?
- [ ] ¿El layout raíz declara `lang` en `<html>`?
