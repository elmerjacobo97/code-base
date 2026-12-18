---
title: Relaciones y el problema N+1
description: Cómo definir relaciones en Eloquent y cargarlas sin lanzar una consulta por fila.
level: intermedio
tags: [laravel, eloquent, relaciones, rendimiento, n+1]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Las **relaciones** (`hasMany`, `belongsTo`, `belongsToMany`...) conectan modelos. El **problema N+1** aparece al recorrer N modelos y acceder a una relación en cada uno: 1 consulta para la lista + N consultas, una por fila. Se soluciona con **eager loading** (`with()`).

## Cómo funciona

```mermaid
flowchart TB
  subgraph Lazy["Lazy loading: 1 + N consultas"]
    A1["select * from posts"] --> A2["select * from users where id = 1"]
    A1 --> A3["select * from users where id = 2"]
    A1 --> A4["... una por cada post"]
  end
  subgraph Eager["Eager loading: 2 consultas"]
    B1["select * from posts"] --> B2["select * from users where id in (1, 2, ...)"]
  end
```

Acceder a `$post->author` dispara una consulta **la primera vez** si la relación no está cargada. Dentro de un bucle eso es una consulta por iteración. `with('author')` carga todos los autores de una vez y los reparte en memoria.

## Uso correcto

```php
class Post extends Model
{
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }
}

$posts = Post::with(['author', 'comments.author'])->latest()->paginate(20);
```

## Ejemplo real

Listado que muestra el número de comentarios sin cargarlos todos, y solo los aprobados:

```php
$posts = Post::query()
    ->with('author:id,name')
    ->withCount(['comments' => fn ($query) => $query->where('approved', true)])
    ->latest()
    ->paginate(20);

// In the view: {{ $post->comments_count }}
```

Detectar el N+1 en desarrollo: Eloquent lanza una excepción si una relación se carga de forma perezosa.

```php
// AppServiceProvider::boot()
Model::preventLazyLoading(! $this->app->isProduction());
```

## Buenas prácticas

- Carga con `with()` toda relación que uses dentro de un bucle o una vista de listado.
- Usa `withCount`, `withSum`, `withExists` cuando solo necesitas un agregado.
- Selecciona columnas en relaciones grandes (`'author:id,name'`), incluyendo siempre la clave.
- Si ya tienes la colección, usa `$posts->load('author')` o `loadMissing()`.

## Errores comunes

```php
// Bad: N+1, one query per post to fetch its author
$posts = Post::latest()->get();
foreach ($posts as $post) {
    echo $post->author->name;
}

// Good: 2 queries in total
$posts = Post::with('author')->latest()->get();
```

```php
// Bad: loading every comment just to count them
$post->comments->count();

// Good: COUNT(*) in the database
Post::withCount('comments')->find($id)->comments_count;
```

```php
// Bad: $post->comments (property) vs $post->comments() (query) confusion
$post->comments->where('approved', true); // filters in PHP after loading all

// Good: filter in SQL
$post->comments()->where('approved', true)->get();
```

## Seguridad y rendimiento

- El N+1 no se nota con 10 filas en local y tumba la base de datos con 10 000 en producción.
- Los API Resources que acceden a relaciones también provocan N+1: usa `whenLoaded('author')`.
- Herramientas como Laravel Debugbar o Telescope muestran el número de consultas por petición.

## Al revisar código de IA

- [ ] ¿Hay accesos a relaciones dentro de `foreach` o en vistas de listado sin `with()`?
- [ ] ¿Cuenta o suma cargando la colección completa?
- [ ] ¿Está activado `preventLazyLoading` en desarrollo?
- [ ] ¿Los Resources usan `whenLoaded` para relaciones opcionales?

## Referencias

- [Eloquent: Relationships](https://laravel.com/docs/13.x/eloquent-relationships)
- [Eager Loading](https://laravel.com/docs/13.x/eloquent-relationships#eager-loading)
