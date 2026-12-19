---
title: Testing en Laravel
description: Feature tests con RefreshDatabase, factories y fakes (Queue, Http) para verificar comportamiento real sin dependencias externas.
level: intermedio
tags: [laravel, testing, pest, phpunit, factories, fakes]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Laravel incluye herramientas de primera clase para escribir **Feature tests** (prueban rutas HTTP, middleware, validación, Policies y base de datos juntos) y **Unit tests** (prueban clases aisladas), compatibles con **Pest** y **PHPUnit**. Además ofrece **Fakes** integrados (`Queue::fake()`, `Http::fake()`, `Mail::fake()`) para aislar integraciones externas sin mocks frágiles.

## Cómo funciona

En un Feature test, Laravel simula la petición HTTP completa en memoria (sin levantar un servidor web) pasando por el router, middleware, Form Request, controlador y base de datos de pruebas. El trait `RefreshDatabase` ejecuta las migraciones una sola vez y envuelve cada test en una transacción SQL que se revierte al finalizar, manteniendo la suite rápida y aislada.

```mermaid
flowchart TD
  A["Test: actingAs(user) + postJson()"] --> B["Router + Middleware + FormRequest"]
  B --> C["Controller + DB (transacción)"]
  C --> D["Fakes<br/>Queue / Http / Mail"]:::info
  D --> E["Assertions<br/>status, JSON, DB, Queue"]:::ok
  E --> F["Rollback automático"]
```

## Uso correcto

Feature test con **Pest** usando `RefreshDatabase`, factories, `Queue::fake()` y `Http::fake()`:

```php
<?php

use App\Jobs\GenerateInvoice;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

test('an authenticated user can pay their order', function (): void {
    Queue::fake();
    Http::fake([
        'api.stripe.com/*' => Http::response(['id' => 'ch_123', 'status' => 'succeeded'], 200),
    ]);

    $user = User::factory()->create();
    $order = Order::factory()->for($user, 'customer')->pending()->create();

    $response = $this->actingAs($user)
        ->postJson(route('orders.pay', $order), ['token' => 'tok_visa']);

    $response->assertOk()
        ->assertJsonPath('status', 'paid');

    $this->assertDatabaseHas('orders', [
        'id' => $order->id,
        'status' => 'paid',
    ]);

    Queue::assertPushedOnce(GenerateInvoice::class);
});
```

## Ejemplo real

Probar explícitamente los **casos negativos** (autorización y validación), que son los que evitan regresiones de seguridad:

```php
<?php

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('a user cannot update another users post', function (): void {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $post = Post::factory()->for($owner)->create(['title' => 'Original']);

    $this->actingAs($intruder)
        ->patchJson(route('posts.update', $post), ['title' => 'Hacked'])
        ->assertForbidden();

    expect($post->fresh()->title)->toBe('Original');
});

test('updating a post validates required fields', function (): void {
    $owner = User::factory()->create();
    $post = Post::factory()->for($owner)->create();

    $this->actingAs($owner)
        ->patchJson(route('posts.update', $post), ['title' => ''])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['title']);
});
```

## Buenas prácticas

- Respeta el runner configurado en `composer.json` (**Pest** o **PHPUnit**); en proyectos nuevos, propón **Pest**.
- Prioriza **Feature tests** para endpoints y flujos de negocio: prueban rutas, middleware, validación, Policies y SQL real en un solo paso. Reserva Unit tests para cálculos o reglas de dominio puras.
- Activa `Http::preventStrayRequests()` en tus tests (o en `TestCase::setUp()`) para fallar inmediatamente si algún código intenta hacer una petición HTTP real por accidente.
- Usa **Model Factories** con estados expresivos (`Order::factory()->paid()->create()`) en lugar de construir arrays manuales duplicados en cada test.
- Prueba siempre tres caminos en cada endpoint importante: éxito (`200`/`201`), entrada inválida (`422`) y falta de permisos (`401`/`403`).

## Errores comunes

```php
// Bad: mocking Eloquent models hides broken queries, missing columns and validation bugs
$mock = Mockery::mock(Order::class);
$mock->shouldReceive('update')->once()->andReturn(true);

// Good: use RefreshDatabase + factories against a real test database
$order = Order::factory()->pending()->create();
$this->actingAs($order->customer)->postJson(route('orders.pay', $order))->assertOk();
$this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'paid']);
```

```php
// Bad: forgetting to fake external HTTP calls makes tests slow, flaky or destructive
$response = $this->postJson('/api/sync'); // hits real third-party API

// Good: block stray requests and stub expected endpoints
Http::preventStrayRequests();
Http::fake(['api.partner.test/*' => Http::response(['synced' => true], 200)]);
$response = $this->postJson('/api/sync')->assertOk();
```

## Seguridad y rendimiento

- **Base de datos de pruebas aislada**: verifica en `phpunit.xml` que `DB_CONNECTION` / `DB_DATABASE` apunten a una base de datos de test; ejecutar `RefreshDatabase` contra una base local compartida borrará tus datos.
- Si tu app usa características propias de Postgres o MySQL (JSONB, `lockForUpdate`, índices parciales), ejecuta la suite de CI contra el mismo motor que producción, no solo SQLite.
- Ejecuta la suite en paralelo con `php artisan test --parallel` cuando crezca.

## Al revisar código de IA

- [ ] ¿La IA solo escribió el caso feliz (`200`) y omitió probar autorización (`403`) y validación (`422`)?
- [ ] ¿Mockeó modelos Eloquent innecesariamente en lugar de usar `RefreshDatabase` y factories?
- [ ] ¿Falta `Queue::fake()`, `Mail::fake()` o `Http::fake()` en un test que dispara efectos externos?
- [ ] ¿El test solo comprueba `assertStatus(200)` sin verificar cambios en base de datos (`assertDatabaseHas`) ni el cuerpo de la respuesta?

## Referencias

- [Laravel Docs: Testing Getting Started](https://laravel.com/docs/13.x/testing)
- [Laravel Docs: HTTP Tests](https://laravel.com/docs/13.x/http-tests)
- [Laravel Docs: Database Testing](https://laravel.com/docs/13.x/database-testing)
