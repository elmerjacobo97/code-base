# Middleware

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/middleware/

## Buenas prácticas

- Usa middleware solo para preocupaciones transversales de HTTP (auth, tenant, cabeceras, rate limiting); la validación de campos pertenece a Form Requests y los permisos sobre un modelo a Policies.
- Usa `withMiddleware()->web(append: [...])` y `api(prepend: [...])` para modificar los grupos por defecto sin sobrescribir todo el stack de Laravel.
- Si necesitas trabajo ligero después de enviar la respuesta al navegador, implementa `terminate(Request $request, Response $response): void` (middleware terminable) o usa `defer()`.

## Seguridad y rendimiento

- El orden importa: un middleware que lee `$request->user()` debe ejecutarse **después** de la sesión y la autenticación (`auth` / `auth:sanctum`).
- No metas consultas pesadas en middleware global: se ejecutará en **todas** las peticiones, incluidas rutas públicas o health checks (`/up`).

## Checklist de revisión

- [ ] ¿La IA intenta registrar middleware en un `app/Http/Kernel.php` inexistente en lugar de `bootstrap/app.php`?
- [ ] ¿Se devuelve siempre la respuesta de `$next($request)`?
- [ ] ¿Hay consultas a base de datos en middleware global que deberían vivir solo en un grupo o ruta concreta?
- [ ] ¿Se usa middleware para validar formularios o sustituir Policies sobre modelos?
