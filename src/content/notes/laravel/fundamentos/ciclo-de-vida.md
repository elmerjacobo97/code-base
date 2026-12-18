---
title: Ciclo de vida de una petición
description: Qué ocurre desde public/index.php hasta que Laravel devuelve una respuesta HTTP.
level: fundamento
tags: [lifecycle, bootstrap, providers, kernel]
updatedOn: 2026-12-18
order: 1
---

## Qué es

El **ciclo de vida** describe el camino exacto de cada petición HTTP en Laravel: entrada por `public/index.php`, arranque de la aplicación en `bootstrap/app.php`, carga de **Service Providers**, paso por el pipeline de middleware, ejecución del controlador y devolución de la respuesta.

## Cómo funciona

En PHP tradicional (PHP-FPM) cada petición arranca y destruye la aplicación en memoria. Entender el orden de arranque evita bugs sutiles como leer configuración antes de que exista o registrar rutas en el lugar equivocado.

```mermaid
flowchart TD
  A["public/index.php"] --> B["bootstrap/app.php"]
  B --> C["Bootstrappers<br/>env, config, errores"]
  C --> D["Service Providers<br/>register() → boot()"]
  D --> E["Middleware global y de ruta"]
  E --> F["Router → Controller"]
  F --> G["Response"]:::ok
```

El paso clave son los **Service Providers** (declarados en `bootstrap/providers.php`):

1. Primero se ejecuta `register()` en **todos** los providers: solo sirve para registrar bindings en el container.
2. Después se ejecuta `boot()` en **todos** los providers: aquí ya puedes resolver servicios, configurar Eloquent o registrar políticas y observers.

## Uso correcto

En Laravel moderno, el arranque de rutas, middleware y excepciones se centraliza en `bootstrap/app.php`:

```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Global or aliased middleware
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Exception reporting and rendering
    })
    ->create();
```

## Ejemplo real

Un `AppServiceProvider` que separa correctamente el registro de servicios (`register`) de la configuración en tiempo de arranque (`boot`):

```php
<?php

namespace App\Providers;

use App\Contracts\PaymentGateway;
use App\Services\StripeGateway;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Only container bindings here
        $this->app->singleton(PaymentGateway::class, StripeGateway::class);
    }

    public function boot(): void
    {
        // Safe to configure framework components here
        Model::preventLazyLoading(! $this->app->isProduction());
        Model::preventSilentlyDiscardingAttributes(! $this->app->isProduction());
    }
}
```

Los providers propios se registran en `bootstrap/providers.php`:

```php
<?php

return [
    App\Providers\AppServiceProvider::class,
];
```

## Buenas prácticas

- Mantén `register()` puro: solo bindings al container, nunca consultas a base de datos ni llamadas a otros servicios.
- Si un provider solo registra bindings pesados que no se usan en todas las peticiones, implementa `DeferrableProvider` con `provides()` para cargarlo solo cuando se resuelva.
- Usa `config()` en lugar de `env()` fuera de `config/*.php`: al ejecutar `php artisan config:cache`, `env()` devuelve `null`.

## Errores comunes

```php
// Bad: resolving services or querying DB inside register() before other providers finish
public function register(): void
{
    $settings = DB::table('settings')->pluck('value', 'key');
    $this->app->instance('settings', $settings);
}

// Good: defer work to boot() or resolve lazily inside a container binding
public function register(): void
{
    $this->app->singleton(SettingsRepository::class, fn () => new SettingsRepository());
}
```

```php
// Bad: calling env() directly in application code (breaks after php artisan config:cache)
$apiKey = env('STRIPE_SECRET');

// Good: read through config/services.php
$apiKey = config('services.stripe.secret');
```

## Seguridad y rendimiento

- En producción ejecuta `php artisan optimize` (cachea configuración, rutas, vistas y eventos) para ahorrar I/O y parseo en cada petición.
- Si despliegas con **Laravel Octane**, la aplicación se arranca una vez y se reutiliza entre peticiones: cualquier estado mutable en `boot()` o en singletons puede filtrarse entre usuarios.

## Al revisar código de IA

- [ ] ¿La IA intenta editar `app/Http/Kernel.php` o `RouteServiceProvider` en un proyecto Laravel 11+? Debe usar `bootstrap/app.php`.
- [ ] ¿Hay llamadas a `env()` fuera de la carpeta `config/`?
- [ ] ¿Se resuelven servicios o modelos Eloquent dentro de `register()` en lugar de `boot()`?
- [ ] ¿Se realizan consultas costosas en `AppServiceProvider::boot()` que penalizan cada petición y comando Artisan?

## Referencias

- [Laravel Docs: Request Lifecycle](https://laravel.com/docs/13.x/lifecycle)
- [Laravel Docs: Service Providers](https://laravel.com/docs/13.x/providers)
