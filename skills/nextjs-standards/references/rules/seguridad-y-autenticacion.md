# Seguridad y autenticación

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/seguridad-y-autenticacion/

## Buenas prácticas

- **Comprueba la identidad y los permisos cerca de los datos** (en la DAL), no solo en un layout o en Proxy: los layouts no se re-renderizan en cada navegación y el router renderiza cada segmento por separado. Un `return null` en el layout no impide acceder a las rutas hijas ni a las acciones.
- **Comprueba autorización, no solo autenticación**: ¿este usuario puede actuar sobre **este** recurso? Es lo que evita las vulnerabilidades IDOR.
- **Valida toda entrada**: `FormData`, `params`, `searchParams`, cabeceras. Un esquema comprueba la **forma**, no la **propiedad** del recurso.
- **Devuelve DTOs mínimos**: solo los campos que el cliente usa, con las reglas de privacidad aplicadas en la DAL.
- **Marca la DAL con `import 'server-only'`** y deja que solo ella lea `process.env` y la base de datos.
- **Sesiones en cookies `HttpOnly`, `Secure` y `SameSite`**, creadas en el servidor y con el mínimo de datos (id y rol; nada de email ni datos sensibles). Considera una librería de sesiones (iron-session, Jose) o de autenticación antes de implementarlo a mano.
- **Si usas Cache Components**, la lectura de sesión es de petición: va tras `<Suspense>`, y la identidad debe formar parte de la clave de cualquier caché por usuario.
- **Aplica límites de frecuencia** a operaciones costosas o abusables (login, envío de emails).
- **Audita lo que más poder tiene**: `proxy.ts` y `route.ts`.

## Seguridad y rendimiento

- **Variables de entorno**: los `.env*` deben ir en `.gitignore`. Solo las `NEXT_PUBLIC_` llegan al navegador y se **inlinean en el build**. Deja que solo la DAL lea secretos.
- **CSRF**: las acciones solo aceptan POST y Next.js compara `Origin` con `Host`; con proxies o CDN, añade los orígenes fiables a `experimental.serverActions.allowedOrigins`.
- **Cifrado de closures**: las variables capturadas por una acción inline se cifran; con varias instancias autoalojadas, comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (base64 de 16, 24 o 32 bytes; por ejemplo `openssl rand -base64 32`). No conviertas el cifrado en tu única defensa.
- **Taint** (`experimental.taint`): capa extra que impide pasar objetos o valores marcados al cliente; no sustituye a filtrar en la DAL.
- **Content Security Policy con nonce**: lo genera Proxy por petición y exige **renderizado dinámico**; las páginas estáticas no pueden llevarlo.
- **Un `use client` con props amplias** o un esquema que acepta de más son los puntos que la propia documentación recomienda revisar primero.

## Checklist de revisión

- [ ] ¿Cada Server Action y Route Handler verifica sesión y propiedad del recurso por sí mismo?
- [ ] ¿La autorización vive en un layout o en Proxy en lugar de junto a los datos?
- [ ] ¿Hay acceso a base de datos o `process.env` fuera de una capa `server-only`?
- [ ] ¿Se pasan filas completas a Client Components en lugar de DTOs?
- [ ] ¿Se decide un permiso a partir de `searchParams`, `params` o campos del formulario?
- [ ] ¿Hay secretos en variables `NEXT_PUBLIC_`?
