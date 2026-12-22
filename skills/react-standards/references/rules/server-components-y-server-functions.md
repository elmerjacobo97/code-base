# Server Components y Server Functions

Referencia: https://codebase.elmerjacobo.dev/react/react-19/server-components-y-server-functions/

## Buenas prácticas

- **Server Component por defecto**; añade `'use client'` solo donde haya estado, Efectos, eventos o APIs del navegador.
- **Empuja la frontera `'use client'` hacia las hojas** del árbol: menos JavaScript enviado.
- **Pasa Server Components como `children`** para mantener lo estático en el servidor dentro de un layout interactivo.
- **Inicia los datos en el servidor y no los esperes** si no son críticos; pásalos como Promise y léelos con `use` bajo `<Suspense>`.
- **Las Server Functions son para mutaciones**, no para leer datos: los frameworks suelen ejecutarlas una a una y sin caché.
- **Mantén los módulos `'use server'` solo con funciones `async` exportadas**; tipos y constantes, en otro archivo.

## Seguridad y rendimiento

- **Todo argumento de una Server Function lo controla el cliente.** Valida (Zod), escapa y autoriza al usuario **en cada función**; no asumas que "solo mi botón la llama".
- **No devuelvas objetos completos de la base de datos** a un Client Component: solo los campos necesarios. Todo lo que cruza la frontera llega al navegador.
- **Secretos y tokens solo en el servidor**. Usa `import 'server-only'` en módulos que no deben empaquetarse al cliente.
- Variables de entorno con prefijo público (`NEXT_PUBLIC_`) acaban en el bundle del cliente.
- Cuidado con **cascadas** (`await` en serie): lanza las promesas en paralelo con `Promise.all` o pásalas sin esperar.
- Una Server Function `'use server'` solo puede llamarse con argumentos serializables (incluye `FormData`); no puede recibir JSX ni eventos.

## Checklist de revisión

- [ ] ¿`'use client'` está en el archivo más pequeño posible, o en layouts y páginas enteras?
- [ ] ¿Cada Server Function valida entradas, comprueba la sesión y autoriza el recurso?
- [ ] ¿Se pasan clases, funciones o instancias como props de servidor a cliente?
- [ ] ¿Se devuelven filas completas (con campos privados) al cliente?
- [ ] ¿Hay secretos o `process.env` sensibles importados desde un Client Component?
- [ ] ¿Se usa una Server Function para obtener datos en lugar de un Server Component?
