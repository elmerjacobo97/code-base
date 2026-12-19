---
title: Service Container e inyección de dependencias
description: Cómo Laravel resuelve clases automáticamente y la diferencia entre bind, singleton y scoped.
level: intermedio
tags: [container, di, singleton, scoped, attributes]
updatedOn: 2026-12-18
order: 2
---

## Qué es

El **Service Container** es el contenedor de inversión de control (IoC) de Laravel. Inspecciona los tipos de los constructores y métodos (mediante reflexión de PHP) para instanciar e inyectar dependencias automáticamente, sin que tengas que construir gráficos de objetos a mano.

## Cómo funciona

Cuando una ruta apunta a un controlador o se ejecuta un job, Laravel pide la clase al container. Si sus parámetros son clases concretas, los resuelve de forma recursiva (**zero-configuration resolution**). Si son interfaces o valores primitivos, consulta los bindings registrados o los **atributos contextuales**.

```mermaid
flowchart TD
  A["Controller::__construct(PaymentGateway)"] --> B["Service Container"]
  B --> C{"¿Binding o atributo?"}
  C -- "Interfaz → StripeGateway" --> D["Instancia o reutiliza según ciclo"]
  C -- "Clase concreta" --> E["Resuelve dependencias por reflexión"]
  D --> F["Inyecta en el controlador"]:::ok
  E --> F
```

Elegir el ciclo de vida del binding importa mucho:

- `bind`: crea una instancia nueva cada vez que se pide.
- `scoped`: crea **una** instancia por petición HTTP o por job en cola, y la limpia al terminar.
- `singleton`: crea **una** instancia para toda la vida del proceso PHP (en Octane o un worker de cola sobrevive entre peticiones o jobs).

## Uso correcto

Inyección por constructor y binding de interfaz mediante atributos modernos (`#[Bind]`, `#[Singleton]`):

```php
<?php

namespace App\Contracts;

use App\Services\StripeGateway;
use Illuminate\Container\Attributes\Bind;
use Illuminate\Container\Attributes\Scoped;

#[Bind(StripeGateway::class)]
#[Scoped]
interface PaymentGateway
{
    public function charge(int $amountInCents, string $token): string;
}
```

Y uso de atributos contextuales para inyectar configuración, discos o el usuario autenticado sin acoplar el servicio a Facades:

```php
<?php

namespace App\Services;

use App\Contracts\PaymentGateway;
use Illuminate\Container\Attributes\Config;
use Illuminate\Container\Attributes\Storage;
use Illuminate\Contracts\Filesystem\Filesystem;

class InvoiceService
{
    public function __construct(
        private readonly PaymentGateway $gateway,
        #[Storage('s3')] private readonly Filesystem $disk,
        #[Config('billing.currency')] private readonly string $currency,
    ) {}
}
```

## Ejemplo real

Binding contextual cuando dos controladores necesitan distintas implementaciones de la misma interfaz (`Filesystem`), definido en `AppServiceProvider::register()`:

```php
<?php

use App\Http\Controllers\AvatarController;
use App\Http\Controllers\ContractController;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

$this->app->when(AvatarController::class)
    ->needs(Filesystem::class)
    ->give(fn () => Storage::disk('public'));

$this->app->when(ContractController::class)
    ->needs(Filesystem::class)
    ->give(fn () => Storage::disk('s3'));
```

Para casos sencillos puedes evitar ese código en el provider usando `#[Storage('public')]` o `#[Give(DatabaseRepository::class)]` directamente en el parámetro del constructor.

## Buenas prácticas

- Usa PHP moderno estricto en tus clases: `declare(strict_types=1);`, tipos explícitos en parámetros, retornos y propiedades, Backed Enums y clases `readonly` / DTOs cuando aporten claridad.
- Prefiere **inyección por constructor** frente a llamar `app(MyService::class)` dentro de métodos: hace explícitas las dependencias y facilita el testing.
- Usa `scoped()` (o `#[Scoped]`) en lugar de `singleton()` para cualquier servicio que guarde estado de la petición, usuario o tenant actual.
- Las **Facades** son cómodas en controladores y rutas, pero en servicios de dominio suele convenir inyectar interfaces o usar atributos (`#[Config]`, `#[Log]`) para mantener las dependencias claras.

## Errores comunes

```php
// Bad: singleton holding per-request state leaks user data across Octane requests or queue jobs
$this->app->singleton(TenantContext::class, fn () => new TenantContext());

// Good: scoped resets automatically on every request or queued job
$this->app->scoped(TenantContext::class, fn () => new TenantContext());
```

```php
// Bad: instantiating dependencies manually with new breaks container resolution and mocking
class OrderService
{
    public function create(array $data): Order
    {
        $mailer = new Mailer(config('mail.default'));
        // ...
    }
}

// Good: let the container inject the dependency
class OrderService
{
    public function __construct(
        private readonly Mailer $mailer,
    ) {}
}
```

## Seguridad y rendimiento

- **Fuga de datos entre usuarios**: un `singleton` con propiedades mutables (tenant, usuario, caché en memoria) es una vulnerabilidad grave bajo **Octane** o workers de cola. Usa `scoped` o haz el servicio stateless.
- Evita usar `app()->make()` dentro de bucles grandes; inyecta la dependencia una sola vez.

## Al revisar código de IA

- [ ] ¿Hay `new SomeService(...)` dentro de controladores o servicios en lugar de inyección por constructor?
- [ ] ¿Se usa `singleton()` para una clase que guarda propiedades mutables por petición o tenant?
- [ ] ¿Se abusa del Service Locator (`app(...)`, `resolve(...)`) escondiendo dependencias?
- [ ] ¿Se crean interfaces y bindings en `AppServiceProvider` para clases que solo tienen una implementación sin necesidad de intercambio?

## Referencias

- [Laravel Docs: Service Container](https://laravel.com/docs/13.x/container)
- [Laravel Docs: Facades](https://laravel.com/docs/13.x/facades)
