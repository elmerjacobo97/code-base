# Static shell, PPR y navegación instantánea

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/static-shell-y-navegacion-instantanea/

## Buenas prácticas

- **Empuja el `await` de `params`, `cookies()`, `headers()` y datos lo más abajo posible**, y rodéalo de `<Suspense>`: cuanto más profundo, más página entra en el shell.
- **Sigue los insights del overlay de desarrollo** (_blocking route_, _blocking-prerender_): nombran la ruta y proponen el arreglo (cachear, mover a Suspense o excluir).
- **Declara `instant = true`** en las rutas clave y bloquea el comportamiento con pruebas E2E.
- **Usa `use cache: private`** para datos que leen `cookies()` o `headers()` directamente y se cachean solo en el navegador; no entra en el static shell.
- **Usa `prefetch={true}` con criterio**: cada enlace prefetcheable cuesta una invocación al servidor.
- **Migra por rutas**: `export const instant = false` deja que un segmento siga bloqueando mientras conviertes el resto.

## Seguridad y rendimiento

- Con Cache Components, **Next.js conserva en el DOM algunas rutas recientes** (`<Activity mode="hidden">`): el estado de componentes (formularios, secciones abiertas) se mantiene al volver, y los Efectos se limpian y recrean al ocultarse y mostrarse.
- **A los bots y crawlers que necesitan los metadatos en `<head>` no se les sirve el shell**: se renderiza la página dinámicamente. Los datos disponibles en el prerender deben estarlo también en la petición o el render puede lanzar un 500.
- Una **página con datos por usuario no es estática**: protege con una comprobación junto a los datos, no solo con el shell.
- `instant` valida en **desarrollo**: Next.js no hace prefetch en `next dev`, así que la sensación real se mide con `next build` y `next start`.

## Checklist de revisión

- [ ] ¿Algún layout hace `await` de `params`, `cookies()` o datos en lo alto del árbol?
- [ ] ¿Cada acceso dinámico tiene un `<Suspense>` cerca, con un _fallback_ útil?
- [ ] ¿Se usa `prefetch` en cientos de enlaces?
- [ ] ¿Hay UI con estado (diálogos, menús) que asume que se desmonta al navegar?
- [ ] ¿Se declara `instant` en un Client Component?
- [ ] ¿Las rutas con datos de sesión usan `use cache: private` o `<Suspense>` en lugar de cachear en el servidor?
