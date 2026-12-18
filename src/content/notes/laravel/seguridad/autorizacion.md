---
title: Autorización con policies
description: Decidir quién puede hacer qué sobre cada modelo, en un solo lugar.
level: intermedio
tags: [laravel, autorizacion, policies, gates, seguridad]
updatedOn: 2026-12-18
order: 2
---

## Qué es

**Autenticación** responde "¿quién eres?"; **autorización** responde "¿puedes hacer esto?". En Laravel la autorización sobre modelos vive en **policies**: una clase por modelo con un método por acción (`view`, `update`, `delete`...).

## Cómo funciona

```mermaid
flowchart TD
  A["Usuario autenticado"] --> B["can('update', $post)"]
  B --> C{"PostPolicy::update(User, Post)"}
  C -- "true" --> D["Continúa"]:::ok
  C -- "false" --> E["403 Forbidden"]:::err
```

- Laravel descubre la policy por convención: `App\Models\Post` → `App\Policies\PostPolicy`.
- Puedes comprobarla en la ruta (`->can()`), en el controlador (`Gate::authorize()`), en el Form Request (`authorize()`) o en Blade (`@can`).
- Los **gates** son lo mismo pero para acciones que no dependen de un modelo (`Gate::define('view-reports', ...)`).

## Uso correcto

```php
// php artisan make:policy PostPolicy --model=Post
class PostPolicy
{
    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    public function delete(User $user, Post $post): bool
    {
        return $user->id === $post->user_id || $user->isAdmin();
    }
}
```

```php
Route::put('/posts/{post}', [PostController::class, 'update'])
    ->middleware('auth')
    ->can('update', 'post');
```

## Ejemplo real

Comprobar en el controlador y en la vista con la misma regla:

```php
public function destroy(Post $post): RedirectResponse
{
    Gate::authorize('delete', $post); // throws AuthorizationException → 403

    $post->delete();

    return to_route('posts.index');
}
```

```blade
@can('delete', $post)
    <form method="POST" action="{{ route('posts.destroy', $post) }}">
        @csrf
        @method('DELETE')
        <button>Eliminar</button>
    </form>
@endcan
```

Filtrar listados para que cada usuario vea solo lo suyo (la policy no filtra consultas):

```php
$posts = $request->user()->posts()->latest()->paginate(20);
```

## Buenas prácticas

- Toda ruta que lee o modifica un recurso de un usuario necesita **autorización**, no solo `auth`.
- Una sola fuente de verdad: la regla en la policy, usada desde rutas, controladores y vistas.
- Ocultar un botón en la vista **no** es autorización; la comprobación real va en el servidor.
- Escribe tests que verifiquen el 403 cuando otro usuario intenta la acción.

## Errores comunes

```php
// Bad: only authentication: any logged-in user can edit any post (IDOR)
Route::put('/posts/{post}', [PostController::class, 'update'])->middleware('auth');

// Good: authentication + authorization
Route::put('/posts/{post}', [PostController::class, 'update'])
    ->middleware('auth')
    ->can('update', 'post');
```

```php
// Bad: permission logic duplicated in each controller
if ($post->user_id !== auth()->id() && ! auth()->user()->is_admin) {
    abort(403);
}

// Good: one rule in PostPolicy, reused everywhere
Gate::authorize('update', $post);
```

## Seguridad y rendimiento

- El fallo más común en APIs es el **IDOR**: cambiar el ID en la URL (`/orders/124`) y ver datos de otro usuario. Lo evita la policy o filtrar por el usuario actual.
- Los métodos `before()` de una policy (por ejemplo, admins) se ejecutan antes que todo: úsalos con cuidado.
- Si la policy consulta relaciones, cárgalas antes en listados para no provocar N+1 con `@can`.

## Al revisar código de IA

- [ ] ¿Las rutas de recursos tienen autorización además de `auth`?
- [ ] ¿Los listados filtran por el usuario o el tenant actual?
- [ ] ¿La lógica de permisos está duplicada fuera de las policies?
- [ ] ¿Solo oculta botones en la vista sin comprobar en el servidor?
- [ ] ¿Hay tests que prueben el 403?

## Referencias

- [Authorization](https://laravel.com/docs/13.x/authorization)
- [OWASP: Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)
