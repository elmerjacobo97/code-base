# Eloquent

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/eloquent/

## Buenas prácticas

- Declara siempre la lista exacta de campos asignables (`#[Fillable]` en Laravel 13+ o `protected $fillable` en Laravel 11–12, según `composer.json`) y oculta campos sensibles (`#[Hidden]` / `$hidden`).
- Pasa a `create()`/`update()` solo `$request->validated()`, nunca `$request->all()`.
- Usa Backed Enums con cast en lugar de strings mágicos para estados.
- Activa el modo estricto en desarrollo para detectar errores pronto:

```php
// AppServiceProvider::boot()
Model::shouldBeStrict(! $this->app->isProduction());
```

## Seguridad y rendimiento

- Desactivar la protección (`Model::unguard()`, `#[Guarded([])]`) abre la puerta a la asignación masiva de campos sensibles.
- `#[Hidden]` evita que `password` o tokens salgan en respuestas JSON.
- `whereRaw` / `DB::raw` con variables concatenadas permiten **inyección SQL**: usa bindings (`whereRaw('price > ?', [$min])`).
- Para recorrer muchas filas usa `chunkById()` o `lazy()` en lugar de `all()`.

## Checklist de revisión

- [ ] ¿Usa `$request->all()` con `create`, `update` o `fill`?
- [ ] ¿Los modelos tienen `#[Fillable]` (o `$fillable`) acotado?
- [ ] ¿Hay SQL crudo con variables concatenadas?
- [ ] ¿Filtra o cuenta en PHP lo que podría hacer la base de datos?
- [ ] ¿Expone campos sensibles al serializar el modelo?
