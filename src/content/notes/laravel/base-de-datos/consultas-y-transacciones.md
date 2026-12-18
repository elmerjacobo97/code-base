---
title: Consultas y transacciones
description: Cuándo usar Query Builder, cómo procesar millones de filas sin agotar RAM y transacciones con lockForUpdate.
level: intermedio
tags: [laravel, database, transactions, lockForUpdate, sql-injection]
updatedOn: 2026-12-18
order: 4
---

## Qué es

Además de Eloquent, Laravel ofrece el **Query Builder** (`DB::table()`), iteradores de baja memoria (`chunkById`, `lazy`, `cursor`) y **transacciones atómicas** (`DB::transaction()`). Dominarlos evita corrupción de datos bajo concurrencia, caídas por falta de memoria y vulnerabilidades de inyección SQL.

## Cómo funciona

Cada método del Query Builder compila SQL con **parámetros enlazados (PDO prepared statements)**, separando la estructura de la consulta de los datos del usuario.

En operaciones que modifican varias filas o dependen de leer-modificar-escribir (como saldos o stock), `DB::transaction()` agrupa las consultas en una sola unidad atómica: si ocurre cualquier excepción dentro del closure, la base de datos ejecuta `ROLLBACK` automático. Combinado con `lockForUpdate()`, bloquea las filas leídas hasta que termina la transacción para impedir **condiciones de carrera (race conditions)**.

```mermaid
sequenceDiagram
  participant P1 as Petición A
  participant DB as Base de datos
  participant P2 as Petición B
  P1->>DB: BEGIN + SELECT ... FOR UPDATE
  P2->>DB: BEGIN + SELECT ... FOR UPDATE
  Note over P2,DB: Espera a que P1 libere el lock
  P1->>DB: UPDATE balance + COMMIT
  DB-->>P2: Devuelve fila ya actualizada
  P2->>DB: Valida saldo real + UPDATE + COMMIT
```

## Uso correcto

Procesar datasets grandes sin cargar toda la tabla en memoria:

- `chunkById(200, ...)`: pagina por clave primaria; seguro incluso si modificas la columna por la que filtras.
- `lazy()` / `lazyById()`: ejecuta en lotes y devuelve una `LazyCollection` que recorres con `foreach`, manteniendo soporte para eager loading.
- `cursor()`: ejecuta una sola consulta manteniendo **un único modelo** en memoria a la vez (máximo ahorro de RAM, pero no soporta eager loading).

```php
<?php

use App\Models\Invoice;
use Illuminate\Database\Eloquent\Collection;

// Safe when updating records during iteration
Invoice::where('status', 'pending')
    ->chunkById(200, function (Collection $invoices): void {
        foreach ($invoices as $invoice) {
            $invoice->markAsExpired();
        }
    });

// Single-model memory footprint when no eager loading is needed
foreach (Invoice::whereYear('issued_at', 2026)->cursor() as $invoice) {
    $exporter->writeRow($invoice);
}
```

## Ejemplo real

Transferencia de saldo atómica con bloqueo pesimista (`lockForUpdate`) y reintento ante deadlocks (`attempts: 5`):

```php
<?php

use App\Models\Wallet;
use Illuminate\Support\Facades\DB;
use RuntimeException;

DB::transaction(function () use ($senderId, $receiverId, $amountCents): void {
    // Lock rows in deterministic ID order to avoid deadlocks
    $ids = [$senderId, $receiverId];
    sort($ids);

    $wallets = Wallet::whereIn('id', $ids)
        ->orderBy('id')
        ->lockForUpdate()
        ->get()
        ->keyBy('id');

    $sender = $wallets->get($senderId);
    $receiver = $wallets->get($receiverId);

    if (! $sender || ! $receiver || $sender->balance_cents < $amountCents) {
        throw new RuntimeException('Insufficient funds.');
    }

    $sender->decrement('balance_cents', $amountCents);
    $receiver->increment('balance_cents', $amountCents);
}, attempts: 5);
```

## Buenas prácticas

- Usa `DB::transaction()` siempre que dos o más escrituras deban triunfar o fallar juntas; pasa `attempts: 5` en rutas con alta concurrencia para reintentar deadlocks transitorios.
- Mantén las transacciones **cortas**: nunca hagas llamadas HTTP externas ni envíes correos dentro de `DB::transaction()` (mantienes locks abiertos y agotas conexiones).
- Cuando necesites expresiones SQL nativas (`whereRaw`, `selectRaw`, `orderByRaw`), pasa **siempre** los valores en el array de bindings (`?`) y valida nombres de columna contra una lista blanca.
- Prefiere `count()`, `exists()` y `sum()` en SQL frente a `$query->get()->count()` en PHP.

## Errores comunes

```php
// Bad: string interpolation inside whereRaw opens SQL injection
$orders = DB::table('orders')
    ->whereRaw("status = '{$status}' AND total > {$minTotal}")
    ->get();

// Good: parameterized bindings keep user input out of SQL syntax
$orders = DB::table('orders')
    ->whereRaw('status = ? AND total > ?', [$status, $minTotal])
    ->get();
```

```php
// Bad: check-then-act without transaction or lock allows double spending
if ($wallet->balance_cents >= $amount) {
    $wallet->decrement('balance_cents', $amount);
}

// Good: lock the row inside a transaction before reading and updating
DB::transaction(function () use ($walletId, $amount): void {
    $wallet = Wallet::whereKey($walletId)->lockForUpdate()->firstOrFail();

    if ($wallet->balance_cents < $amount) {
        throw new RuntimeException('Insufficient funds.');
    }

    $wallet->decrement('balance_cents', $amount);
});
```

## Seguridad y rendimiento

- **SQL injection en ordenación dinámica**: PDO no puede parametrizar nombres de columna ni `ASC`/`DESC`. Si el cliente envía `?sort=created_at`, valida siempre contra una lista blanca (`in_array($sort, ['created_at', 'total'], true)`).
- **`chunk()` mientras mutas la condición**: si filtras por `where('processed', false)` y dentro del chunk pones `processed = true`, `chunk()` usa `OFFSET` y **saltará la mitad de los registros**. Usa `chunkById()` o `lazyById()`.

## Al revisar código de IA

- [ ] ¿Hay variables interpoladas (`"$var"`) dentro de `DB::raw()`, `whereRaw()`, `selectRaw()` u `orderByRaw()`?
- [ ] ¿Acepta `orderBy($request->input('sort'))` sin una lista blanca de columnas permitidas?
- [ ] ¿Hay operaciones de saldo, inventario o cupones que leen y actualizan sin `DB::transaction()` + `lockForUpdate()`?
- [ ] ¿Se hacen llamadas a APIs externas (`Http::post`) dentro de una transacción abierta?

## Referencias

- [Laravel Docs: Database Transactions](https://laravel.com/docs/13.x/database#database-transactions)
- [Laravel Docs: Query Builder](https://laravel.com/docs/13.x/queries)
- [Laravel Docs: Eloquent Chunking & Cursors](https://laravel.com/docs/13.x/eloquent#chunking-results)
