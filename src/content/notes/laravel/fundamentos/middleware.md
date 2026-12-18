---
title: Middleware
description: Interceptar peticiones y respuestas HTTP y registrar middleware en bootstrap/app.php.
level: fundamento
tags: [laravel, middleware, http, bootstrap]
updatedOn: 2026-12-18
order: 4
---

## Qué es

Un **middleware** es una capa que envuelve la ejecución de una ruta para inspeccionar o modificar la petición HTTP antes del controlador (autenticación, rate limiting, locale, CORS) o la respuesta al salir (cabeceras de seguridad, cookies, logging).

## Cómo funciona

El pipeline de middleware funciona como capas concéntricas alrededor del controlador. Cada clase recibe `$request` y una clausura `$next` que delega a la siguiente capa.

```mermaid
flowchart TD
  A["Request"] --> B["Middleware global<br/>CORS, proxies"]
  B --> C["Grupo web / api<br/>sesión, CSRF, throttle"]
  C --> D["Middleware de ruta<br/>auth, subscribed"]
  D --> E["Controller"]
  E --> F["Respuesta de vuelta por las capas"]:::ok
```

Desde Laravel 11 no existe `app/Http/Kernel.php`: el registro global, los grupos (`web`, `api`) y los alias se configuran en `bootstrap/app.php` dentro de `withMiddleware()`.

## Uso correcto

Un middleware personalizado implementa `handle(Request $request, Closure $next): Response`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsSubscribed
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->hasActiveSubscription()) {
            return to_route('billing.index');
        }

        return $next($request);
    }
}
```

Registro de alias y grupos en `bootstrap/app.php`:

```php
<?php

use App\Http\Middleware\EnsureUserIsSubscribed;
use App\Http\Middleware\ForceJsonResponse;
use Illuminate\Foundation\Configuration\Middleware;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'subscribed' => EnsureUserIsSubscribed::class,
    ]);

    $middleware->api(prepend: [
        ForceJsonResponse::class,
    ]);
})
```

## Ejemplo real

Middleware que añade un `X-Request-Id` para trazabilidad en logs y en la respuesta (trabajo **antes** y **después** de `$next`):

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AssignRequestId
{
    public function handle(Request $request, Closure $next): Response
    {
        $requestId = $request->header('X-Request-Id') ?: (string) Str::uuid();

        Context::add('request_id', $requestId);

        $response = $next($request);
        $response->headers->set('X-Request-Id', $requestId);

        return $response;
    }
}
```

## Buenas prácticas

- Usa middleware solo para preocupaciones transversales de HTTP (auth, tenant, cabeceras, rate limiting); la validación de campos pertenece a Form Requests y los permisos sobre un modelo a Policies.
- Usa `withMiddleware()->web(append: [...])` y `api(prepend: [...])` para modificar los grupos por defecto sin sobrescribir todo el stack de Laravel.
- Si necesitas trabajo ligero después de enviar la respuesta al navegador, implementa `terminate(Request $request, Response $response): void` (middleware terminable) o usa `defer()`.

## Errores comunes

```php
// Bad: forgetting to return $next($request) breaks the HTTP pipeline
public function handle(Request $request, Closure $next): Response
{
    $next($request);
}

// Good: return the Response produced by $next
public function handle(Request $request, Closure $next): Response
{
    return $next($request);
}
```

```php
// Bad: mutating global state or keeping per-request properties on a middleware under Octane
class TrackTenant
{
    private ?string $tenantId = null;

    public function handle(Request $request, Closure $next): Response
    {
        $this->tenantId = $request->header('X-Tenant');
        return $next($request);
    }
}

// Good: store request-scoped metadata in $request->attributes or Context
public function handle(Request $request, Closure $next): Response
{
    Context::add('tenant_id', $request->header('X-Tenant'));
    return $next($request);
}
```

## Seguridad y rendimiento

- El orden importa: un middleware que lee `$request->user()` debe ejecutarse **después** de la sesión y la autenticación (`auth` / `auth:sanctum`).
- No metas consultas pesadas en middleware global: se ejecutará en **todas** las peticiones, incluidas rutas públicas o health checks (`/up`).

## Al revisar código de IA

- [ ] ¿La IA intenta registrar middleware en un `app/Http/Kernel.php` inexistente en lugar de `bootstrap/app.php`?
- [ ] ¿Se devuelve siempre la respuesta de `$next($request)`?
- [ ] ¿Hay consultas a base de datos en middleware global que deberían vivir solo en un grupo o ruta concreta?
- [ ] ¿Se usa middleware para validar formularios o sustituir Policies sobre modelos?

## Referencias

- [Laravel Docs: Middleware](https://laravel.com/docs/13.x/middleware)
- [Laravel Docs: Context](https://laravel.com/docs/13.x/context)
