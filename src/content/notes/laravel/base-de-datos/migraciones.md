---
title: Migraciones
description: Control de versiones del esquema de base de datos y cómo cambiarlo sin perder datos.
level: fundamento
tags: [laravel, base-de-datos, migraciones, schema]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Una **migración** es un archivo PHP que describe un cambio en el esquema (crear tabla, añadir columna, índice...). Laravel guarda en la tabla `migrations` cuáles ya se ejecutaron, así todos los entornos llegan al mismo esquema ejecutando `php artisan migrate`.

## Cómo funciona

```mermaid
flowchart TD
  A["database/migrations/*.php"] --> B["php artisan migrate"]
  B --> C{"¿Está en la tabla migrations?"}
  C -- "Sí" --> D["Se salta"]
  C -- "No" --> E["Ejecuta up() y la registra"]:::ok
```

- Se ejecutan en orden por el **timestamp** del nombre del archivo.
- `up()` aplica el cambio; `down()` lo revierte con `migrate:rollback`.
- Una migración ya ejecutada en producción **no se edita**: se crea otra nueva.

## Uso correcto

```php
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('status')->index();
            $table->unsignedInteger('total_cents');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
```

## Ejemplo real

Añadir una columna obligatoria a una tabla con datos: primero nullable, rellenar, y después hacerla obligatoria.

```php
// 2026_12_01_000000_add_currency_to_orders_table.php
public function up(): void
{
    Schema::table('orders', function (Blueprint $table) {
        $table->string('currency', 3)->nullable()->after('total_cents');
    });

    DB::table('orders')->whereNull('currency')->update(['currency' => 'EUR']);

    Schema::table('orders', function (Blueprint $table) {
        $table->string('currency', 3)->nullable(false)->change();
    });
}
```

## Buenas prácticas

- Una migración = un cambio lógico. Nombres descriptivos: `add_currency_to_orders_table`.
- Usa `foreignId()->constrained()` para que la base de datos garantice la integridad, no solo el código.
- Indexa las columnas que usas en `where`, `orderBy` y joins.
- Guarda importes en enteros (céntimos) o `decimal`, nunca en `float`.

## Errores comunes

```php
// Bad: editing a migration that already ran in production (other environments never get the change)
// 2026_01_10_create_orders_table.php  ← added ->string('currency') here

// Good: new migration for every change
// php artisan make:migration add_currency_to_orders_table
```

```php
// Bad: required column on a table that already has rows: fails or fills with ''
$table->string('currency', 3);

// Good: default value (or nullable + backfill)
$table->string('currency', 3)->default('EUR');
```

## Seguridad y rendimiento

- `migrate:fresh`, `migrate:refresh` y `db:wipe` **borran datos**: nunca contra una base de datos real.
- En tablas grandes, añadir índices o cambiar columnas puede bloquear la tabla: planifica ventanas o usa herramientas de migración online.
- En producción ejecuta `php artisan migrate --force` como paso del deploy y revisa antes con `migrate --pretend`.

## Al revisar código de IA

- [ ] ¿Edita una migración existente en lugar de crear una nueva?
- [ ] ¿Las claves foráneas usan `constrained()`?
- [ ] ¿Añade columnas obligatorias sin `default` a tablas con datos?
- [ ] ¿`down()` revierte exactamente lo que hace `up()`?
- [ ] ¿Sugiere `migrate:fresh` fuera de un entorno de pruebas?

## Referencias

- [Migrations](https://laravel.com/docs/13.x/migrations)
