# Datos y streaming

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/datos-y-streaming/

## Buenas prácticas

- **Pide los datos donde se usan** y deja que la memoización evite duplicados.
- **Lanza en paralelo lo independiente** con `Promise.all`; usa `Promise.allSettled` si un fallo no debe tumbar al resto.
- **Pon el `<Suspense>` lo más cerca posible del dato lento**; `loading.tsx` cubre la página entera y es el recurso grueso.
- **Diseña fallbacks con sentido**: esqueletos o una parte útil de la pantalla futura (título, portada), no solo un spinner.
- **Para datos en Client Components**, pasa una Promise desde el servidor y léela con `use`, o usa SWR o TanStack Query si necesitas caché en el cliente (ver [Datos y estado del servidor](/react/calidad/datos-y-estado-del-servidor/)).
- **No llames a tus propios Route Handlers desde un Server Component**: añade una petición de servidor innecesaria; llama directamente a la función de datos.

## Seguridad y rendimiento

- **Consultar la base de datos desde un Server Component no te exime de autorizar**: comprueba sesión y permisos en la función de acceso a datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Una **cascada** de `await` en serie suma las latencias; mídela en lugar de suponerla.
- `React.cache` **no persiste entre peticiones**: no sustituye al caché de datos.
- Un `await` de datos lentos en el layout retrasa el primer chunk de todo el segmento.

## Checklist de revisión

- [ ] ¿Hay `await` consecutivos de peticiones independientes?
- [ ] ¿Un layout espera datos lentos o por petición sin `<Suspense>`?
- [ ] ¿Se llama a un Route Handler propio desde un Server Component?
- [ ] ¿Las consultas con ORM repetidas en página y metadata usan `React.cache`?
- [ ] ¿Los fallbacks son útiles o hay `loading.tsx` genérico en todo?
- [ ] ¿Se usa `useEffect` + `fetch` donde bastaba un Server Component?
