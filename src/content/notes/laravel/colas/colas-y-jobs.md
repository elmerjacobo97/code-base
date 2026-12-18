---
title: Colas y jobs
description: Mover trabajo lento fuera de la petición HTTP de forma fiable y reintentable.
level: intermedio
tags: [laravel, colas, jobs, asincronia, rendimiento]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Una **cola** guarda tareas (**jobs**) para ejecutarlas después en un proceso aparte (**worker**). Así la petición responde rápido y el trabajo lento (emails, PDFs, llamadas a APIs externas) se hace en segundo plano, con reintentos si falla.

## Cómo funciona

```mermaid
sequenceDiagram
  participant App as Petición HTTP
  participant Queue as Cola (Redis, base de datos, SQS)
  participant Worker as queue:work
  App->>Queue: dispatch(SendInvoice)
  App-->>App: responde al usuario
  Worker->>Queue: toma el siguiente job
  Worker->>Worker: handle()
  alt falla
    Worker->>Queue: lo reintenta tras el backoff
  else agota los intentos
    Worker->>Worker: failed_jobs + failed()
  end
```

- El job se **serializa** (con `SerializesModels` solo guarda el ID del modelo y lo vuelve a cargar en el worker).
- El worker es un proceso de larga duración: `php artisan queue:work`. Sin worker, los jobs se quedan esperando.
- En local, `QUEUE_CONNECTION=sync` ejecuta los jobs al momento, sin cola.

## Uso correcto

```php
// php artisan make:job SendInvoice
use Illuminate\Queue\Attributes\Backoff;
use Illuminate\Queue\Attributes\Tries;

#[Tries(3)]
#[Backoff(60)]
class SendInvoice implements ShouldQueue
{
    use Queueable;

    public function __construct(public Order $order) {}

    public function handle(InvoiceMailer $mailer): void
    {
        $mailer->send($this->order);
    }

    public function failed(?Throwable $exception): void
    {
        Log::error('Invoice not sent', ['order_id' => $this->order->id]);
    }
}
```

```php
SendInvoice::dispatch($order);
```

## Ejemplo real

Despachar dentro de una transacción: el job debe esperar a que se confirme, o el worker puede no encontrar el pedido.

```php
DB::transaction(function () use ($cart) {
    $order = Order::createFromCart($cart);

    SendInvoice::dispatch($order)->afterCommit();
});
```

Jobs que no deben ejecutarse dos veces a la vez para el mismo recurso:

```php
class SyncInventory implements ShouldQueue, ShouldBeUnique
{
    use Queueable;

    public function __construct(public Product $product) {}

    public function uniqueId(): string
    {
        return (string) $this->product->id;
    }
}
```

## Buenas prácticas

- Haz los jobs **idempotentes**: si se ejecutan dos veces (reintento), el resultado debe ser el mismo.
- Pasa IDs o modelos, no objetos enormes ni closures con estado.
- Define `tries`, `backoff` y `timeout`; los valores por defecto rara vez encajan con APIs externas.
- Supervisa los workers (Supervisor, Laravel Horizon) y reinícialos en cada deploy con `php artisan queue:restart`.

## Errores comunes

```php
// Bad: slow work inside the request (user waits, timeout if the API is down)
public function store(StoreOrderRequest $request)
{
    $order = Order::create($request->validated());
    Mail::to($order->user)->send(new InvoiceMail($order)); // 2-5 seconds
}

// Good: respond now, send in the background
SendInvoice::dispatch($order)->afterCommit();
```

```php
// Bad: not idempotent: a retry charges the customer twice
public function handle(): void
{
    $this->payments->charge($this->order);
}

// Good: check state before acting
public function handle(): void
{
    if ($this->order->isPaid()) {
        return;
    }

    $this->payments->charge($this->order, idempotencyKey: "order-{$this->order->id}");
}
```

## Seguridad y rendimiento

- Los workers no recargan el código: tras un deploy siguen ejecutando la versión anterior hasta `queue:restart`.
- Revisa `failed_jobs` (`php artisan queue:failed`) y alerta cuando crezca; un job fallido en silencio es un email que nunca llegó.
- No pongas datos sensibles en el payload si la cola no está cifrada; implementa `ShouldBeEncrypted` si hace falta.
- Separa colas por prioridad (`->onQueue('emails')`) para que un lote masivo no bloquee lo urgente.

## Al revisar código de IA

- [ ] ¿Hace llamadas lentas (email, APIs, PDFs) dentro de la petición?
- [ ] ¿Los jobs despachados dentro de transacciones usan `afterCommit()`?
- [ ] ¿El `handle()` es idempotente ante reintentos?
- [ ] ¿Define intentos, backoff y manejo de `failed()`?
- [ ] ¿El deploy incluye `queue:restart`?

## Referencias

- [Queues](https://laravel.com/docs/13.x/queues)
- [Laravel Horizon](https://laravel.com/docs/13.x/horizon)
