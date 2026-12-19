---
title: Eloquent
description: El ORM de Laravel, asignación masiva, casts y cómo proteger los modelos.
level: fundamento
tags: [laravel, eloquent, orm, mass-assignment]
updatedOn: 2026-12-18
order: 2
---

## Qué es

**Eloquent** es el ORM de Laravel: cada tabla tiene un **modelo** y cada fila es una instancia de ese modelo. Sigue el patrón _Active Record_: el propio objeto sabe guardarse (`$order->save()`).

## Cómo funciona

```mermaid
flowchart TD
  A["Order::where('status', 'paid')"] --> B["Query builder"]
  B --> C["SQL: select * from orders where status = ?"]
  C --> D["Filas"]
  D --> E["Collection de modelos Order"]:::ok
```

- **Convenciones**: el modelo `Order` usa la tabla `orders` y la clave `id`; `created_at` y `updated_at` se gestionan solos.
- **Asignación masiva**: `create()`, `fill()` y `update()` reciben un array; solo se asignan los atributos permitidos con `#[Fillable]`.
- **Casts**: convierten columnas a tipos PHP (`bool`, `array`, fechas, enums) al leer y escribir.

## Uso correcto

En Laravel 13 la configuración del modelo se declara con atributos PHP:

```php
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class, // backed enum
        ];
    }
}
```

## Ejemplo real

Scopes para reutilizar consultas y nombrarlas por intención:

```php
class Order extends Model
{
    #[Scope]
    protected function paid(Builder $query): void
    {
        $query->where('status', OrderStatus::Paid);
    }
}

$recentPaidOrders = Order::paid()
    ->where('created_at', '>=', now()->subDays(30))
    ->latest()
    ->paginate(20);
```

## Buenas prácticas

- Declara siempre la lista exacta de campos asignables (`#[Fillable]` en Laravel 13+ o `protected $fillable` en Laravel 11–12, según `composer.json`) y oculta campos sensibles (`#[Hidden]` / `$hidden`).
- Pasa a `create()`/`update()` solo `$request->validated()`, nunca `$request->all()`.
- Usa Backed Enums con cast en lugar de strings mágicos para estados.
- Activa el modo estricto en desarrollo para detectar errores pronto:

```php
// AppServiceProvider::boot()
Model::shouldBeStrict(! $this->app->isProduction());
```

## Errores comunes

```php
// Bad: mass assignment of everything the client sends (is_admin=1 → privilege escalation)
User::create($request->all());

// Good: only validated fields, and only those in #[Fillable]
User::create($request->validated());
```

```php
// Bad: loading every row into memory to count or filter in PHP
$total = Order::all()->where('status', 'paid')->count();

// Good: let the database do it
$total = Order::where('status', 'paid')->count();
```

```php
// Bad: get() + first element
$user = User::where('email', $email)->get()[0];

// Good
$user = User::where('email', $email)->firstOrFail();
```

## Seguridad y rendimiento

- Desactivar la protección (`Model::unguard()`, `#[Guarded([])]`) abre la puerta a la asignación masiva de campos sensibles.
- `#[Hidden]` evita que `password` o tokens salgan en respuestas JSON.
- `whereRaw` / `DB::raw` con variables concatenadas permiten **inyección SQL**: usa bindings (`whereRaw('price > ?', [$min])`).
- Para recorrer muchas filas usa `chunkById()` o `lazy()` en lugar de `all()`.

## Al revisar código de IA

- [ ] ¿Usa `$request->all()` con `create`, `update` o `fill`?
- [ ] ¿Los modelos tienen `#[Fillable]` (o `$fillable`) acotado?
- [ ] ¿Hay SQL crudo con variables concatenadas?
- [ ] ¿Filtra o cuenta en PHP lo que podría hacer la base de datos?
- [ ] ¿Expone campos sensibles al serializar el modelo?

## Referencias

- [Eloquent: Getting Started](https://laravel.com/docs/13.x/eloquent)
- [Eloquent: Mutators & Casting](https://laravel.com/docs/13.x/eloquent-mutators)
