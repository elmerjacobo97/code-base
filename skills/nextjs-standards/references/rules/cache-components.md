# Cache Components y use cache

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/cache-components/

## Buenas prácticas

- **Pon `cacheLife` en cada `use cache`**: la vida útil queda visible en el sitio de uso en lugar de depender del perfil `default`.
- **Cachea lo que no depende de la petición** y puedes servir algo desactualizado un rato; lo personal, por petición dentro de `<Suspense>`.
- **Lee `cookies()`, `headers()` y `searchParams` fuera del ámbito cacheado** y pasa el valor como argumento: pasa a formar parte de la clave.
- **Empuja los accesos dinámicos hacia abajo en el árbol** para que más página entre en el static shell (ver [Static shell y navegación instantánea](/nextjs/cache/static-shell-y-navegacion-instantanea/)).
- **Combina `cacheTag` con un `cacheLife` largo (`max`)** para contenido de un CMS y revalida por etiqueta cuando cambie.
- **Devuelve un valor serializable para los fallos esperados** (`{ ok: false, code: 'NOT_FOUND' }`): un error lanzado dentro de una función cacheada pierde su clase y propiedades personalizadas.
- **Argumentos y retorno deben ser serializables**: nada de instancias de clase, funciones sueltas ni `URL`. `children` y Server Actions se pueden pasar sin leerlos.
- **Para un valor distinto por petición** (`Math.random()`, `Date.now()`, `crypto.randomUUID()`) llama a `await io()` antes y envuelve en `<Suspense>`; o cachea el valor si todos deben ver el mismo.

## Seguridad y rendimiento

- **No cachees datos por usuario en el servidor sin que la identidad forme parte de la clave.** Si lees la sesión, pasa el `userId` como argumento; para caché solo en el navegador existe `use cache: private`.
- **`use cache` en memoria no persiste entre peticiones en serverless**: cada instancia es efímera y un deploy nuevo la vacía. Para un caché compartido y duradero existe `use cache: remote`, a cambio de una ida y vuelta de red que solo compensa con una tasa de aciertos alta.
- **Cada deploy invalida** las entradas cuyo código cambió: la clave incluye un hash de la implementación.
- **Con Draft Mode activo**, las funciones cacheadas se ejecutan en cada petición sin guardar el resultado.
- `generateStaticParams` debe devolver **al menos un parámetro** con Cache Components, y `dynamicParams` no está soportado.
- Para depurar: `NEXT_PRIVATE_DEBUG_CACHE=1` muestra el comportamiento de caché en desarrollo y producción.

## Checklist de revisión

- [ ] ¿Cada `use cache` tiene `cacheLife` explícito?
- [ ] ¿Se lee `cookies()`, `headers()` o `searchParams` dentro de un ámbito cacheado?
- [ ] ¿Hay datos por petición sin `<Suspense>` o cacheados sin que la identidad esté en la clave?
- [ ] ¿Se usan `dynamic`, `revalidate` o `fetchCache` con Cache Components activado?
- [ ] ¿Se pasan instancias de clase o funciones como argumentos de una función cacheada?
- [ ] ¿Hay `Math.random()` o `Date.now()` sin `io()` ni `use cache`?
