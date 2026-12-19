---
title: Rutas y controladores
description: Definición de endpoints, Route Model Binding con scope y controladores delgados.
level: fundamento
tags: [routing, controllers, model-binding, api]
updatedOn: 2026-12-18
order: 3
---

## Qué es

El **router** de Laravel mapea una URL y un verbo HTTP a una acción (normalmente un método de controlador). Con **Route Model Binding**, Laravel resuelve automáticamente el modelo Eloquent a partir del parámetro de la ruta y devuelve `404` si no existe.

## Cómo funciona

Las rutas web viven en `routes/web.php` (con sesión, cookies y protección CSRF) y las de API en `routes/api.php` (stateless, con prefijo `/api`). Cuando el nombre del segmento `{post}` coincide con el parámetro tipado `Post $post` del controlador, el middleware `SubstituteBindings` consulta la base de datos antes de ejecutar tu método.

```mermaid
flowchart TD
  A["GET /users/7/posts/mi-slug"] --> B["Router empareja patrón"]
  B --> C{"SubstituteBindings<br/>resuelve User y Post"}
  C -- "No existe o no pertenece al user" --> D["404 Not Found"]:::err
  C -- "Válido" --> E["PostController::show(User, Post)"]:::ok
```

Si la ruta enlaza un modelo hijo usando una clave personalizada (`{post:slug}`) o encadena `->scopeBindings()`, Laravel verifica que el hijo **pertenezca** al padre (`$user->posts()`). Sin esto, cualquiera podría pedir `/users/7/posts/99` aunque el post `99` sea de otro usuario.

## Uso correcto

```php
<?php

use App\Http\Controllers\PublishPostController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

// Resourceful routes with named actions
Route::resource('posts', PostController::class)->only(['index', 'show', 'store']);

// Scoped nested binding: ensures the post belongs to the given user
Route::get('/users/{user}/posts/{post}', [PostController::class, 'show'])
    ->scopeBindings()
    ->name('users.posts.show');

// Single-action (invokable) controller for non-CRUD actions
Route::post('/posts/{post}/publish', PublishPostController::class)
    ->name('posts.publish');
```

Controlador de acción única (invokable) que mantiene la lógica enfocada:

```php
<?php

namespace App\Http\Controllers;

use App\Actions\PublishPost;
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class PublishPostController extends Controller
{
    public function __invoke(Post $post, PublishPost $publishPost): RedirectResponse
    {
        Gate::authorize('publish', $post);

        $publishPost->execute($post);

        return to_route('posts.show', $post);
    }
}
```

## Ejemplo real

Grupo de rutas API protegidas con `auth:sanctum`, nombres coherentes y bindings con scope para un SaaS multi-proyecto:

```php
<?php

use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')
    ->prefix('v1')
    ->name('api.v1.')
    ->scopeBindings()
    ->group(function (): void {
        Route::apiResource('projects.tasks', TaskController::class);
    });
```

Laravel genera rutas como `/api/v1/projects/{project}/tasks/{task}` y garantiza que `{task}` pertenezca a `{project}` antes de entrar al controlador.

## Buenas prácticas

- Pon nombre (`->name(...)`) a las rutas y genera URLs con `route()` o `to_route()`: evita rutas hardcodeadas repartidas por vistas y controladores.
- Usa `Route::resource()` / `Route::apiResource()` para CRUD estándar y controladores **invokables** (`__invoke`) cuando una acción no encaja en CRUD (como publicar, exportar o cancelar).
- Evita closures en archivos de rutas de producción: `php artisan route:cache` falla si hay rutas basadas en closures.
- Mantén los controladores delgados: reciben la petición (Form Request), autorizan (Policy), delegan la lógica de negocio a **Action classes** (`app/Actions/`, una acción por clase usando Eloquent directo sin capa Repository innecesaria) y devuelven la respuesta.
- En endpoints JSON, serializa siempre con **API Resources** (`JsonResource` + `whenLoaded()`) para fijar el contrato y evitar fugas de columnas o N+1.

## Errores comunes

```php
// Bad: manual lookup duplicates 404 handling and misses scoped relationship checks
Route::get('/projects/{projectId}/tasks/{taskId}', function (int $projectId, int $taskId) {
    $task = Task::find($taskId);
    if (! $task) {
        abort(404);
    }

    return $task; // IDOR: never checked if task belongs to projectId
});

// Good: scoped route model binding enforces the parent-child relationship
Route::get('/projects/{project}/tasks/{task}', [TaskController::class, 'show'])
    ->scopeBindings();
```

```php
// Bad: closure route prevents php artisan route:cache in production
Route::get('/health-check', fn () => ['ok' => true]);

// Good: controller class (or built-in health: '/up' in bootstrap/app.php)
Route::get('/health-check', HealthCheckController::class);
```

## Seguridad y rendimiento

- **IDOR (Insecure Direct Object Reference)**: el Route Model Binding comprueba que el recurso existe, **no** que el usuario actual tenga permiso para verlo. Combina siempre `scopeBindings()` con Policies (`Gate::authorize()` o middleware `can`).
- Usa `php artisan route:cache` en producción para compilar la tabla de rutas en un solo archivo PHP.

## Al revisar código de IA

- [ ] ¿La IA dejó rutas con closures que rompen `route:cache`?
- [ ] En rutas anidadas (`/teams/{team}/invoices/{invoice}`), ¿falta `->scopeBindings()`?
- [ ] ¿El controlador contiene cientos de líneas de consultas y lógica de negocio que deberían estar en una clase Action/Service?
- [ ] ¿Se validan permisos (Policy/Gate) además del Route Model Binding?

## Referencias

- [Laravel Docs: Routing](https://laravel.com/docs/13.x/routing)
- [Laravel Docs: Controllers](https://laravel.com/docs/13.x/controllers)
