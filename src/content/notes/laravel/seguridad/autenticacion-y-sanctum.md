---
title: Autenticación y Sanctum
description: Guards, sesiones con protección CSRF y tokens de API con abilities y caducidad en Laravel Sanctum.
level: intermedio
tags: [laravel, autenticacion, sanctum, csrf, seguridad]
updatedOn: 2026-12-18
order: 3
---

## Qué es

La **autenticación** identifica quién hace la petición HTTP. Laravel gestiona sesiones web (cookies + CSRF) con el guard `web` y proporciona **Laravel Sanctum** para autenticar tanto SPAs en el mismo dominio (mediante cookies HttpOnly) como APIs externas o apps móviles (mediante tokens bearer con permisos acotados).

## Cómo funciona

Un **guard** define cómo se autentica cada petición y un **provider** cómo se recupera el usuario (normalmente el modelo `User`).

```mermaid
flowchart TD
  A["Cliente"] --> B{"Tipo de cliente"}
  B -- "Web / SPA mismo dominio" --> C["Cookie de sesión HttpOnly + CSRF"]
  B -- "App móvil / API externa" --> D["Authorization: Bearer token"]
  C --> E{"middleware auth / auth:sanctum"}
  D --> E
  E -- "Válido" --> F["$request->user()"]:::ok
  E -- "Inválido" --> G["401 Unauthorized / Login"]:::err
```

Sanctum guarda solo el **hash SHA-256** del token en la tabla `personal_access_tokens`. El valor en texto plano (`$token->plainTextToken`) solo existe en el instante en que se crea.

## Uso correcto

Login con sesión web regenerando el ID de sesión para prevenir _session fixation_:

```php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    public function store(LoginRequest $request): RedirectResponse
    {
        if (! Auth::attempt($request->validated(), remember: $request->boolean('remember'))) {
            return back()
                ->withErrors(['email' => __('auth.failed')])
                ->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }
}
```

## Ejemplo real

Proteger una API con **Sanctum** y comprobar los permisos del token (_abilities_). Primero se registran los alias en `bootstrap/app.php`:

```php
<?php

use Illuminate\Foundation\Configuration\Middleware;
use Laravel\Sanctum\Http\Middleware\CheckAbilities;
use Laravel\Sanctum\Http\Middleware\CheckForAnyAbility;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'abilities' => CheckAbilities::class,
        'ability' => CheckForAnyAbility::class,
    ]);
})
```

En `routes/api.php`, exige autenticación y el permiso exacto del token:

```php
<?php

use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'ability:orders:read'])
    ->get('/orders', [OrderController::class, 'index']);

Route::middleware(['auth:sanctum', 'abilities:orders:write,billing:charge'])
    ->post('/orders', [OrderController::class, 'store']);
```

Al emitir un token, otorga el mínimo privilegio y fija una fecha de expiración:

```php
<?php

$plainTextToken = $user->createToken(
    name: 'mobile-app',
    abilities: ['orders:read'],
    expiresAt: now()->addDays(30),
)->plainTextToken;
```

## Buenas prácticas

- Para SPAs en el mismo dominio (o subdominio), usa autenticación por **cookies HttpOnly + CSRF** de Sanctum en lugar de guardar tokens en `localStorage` (donde un XSS podría robarlos).
- Al cerrar sesión, invalida la sesión y regenera el token CSRF (`$request->session()->invalidate()` y `$request->session()->regenerateToken()`).
- Emite tokens API con `abilities` concretas y `expiresAt`; evita crear tokens con `['*']` sin caducidad.
- Protege los endpoints de login, registro y reset de contraseña con **rate limiting** (`throttle`).

## Errores comunes

```php
// Bad: forgetting session regeneration after login allows session fixation
if (Auth::attempt($credentials)) {
    return redirect()->intended('/dashboard');
}

// Good: regenerate the session ID right after authenticating
if (Auth::attempt($credentials)) {
    $request->session()->regenerate();
    return redirect()->intended('/dashboard');
}
```

```php
// Bad: wildcard API token that never expires
$token = $user->createToken('integration')->plainTextToken;

// Good: least privilege and explicit expiration
$token = $user->createToken(
    name: 'ci-deploy',
    abilities: ['releases:create'],
    expiresAt: now()->addDays(7),
)->plainTextToken;
```

## Seguridad y rendimiento

- **CSRF**: nunca desactives la protección CSRF en `routes/web.php`, salvo en webhooks externos que verifiques mediante firma criptográfica (por ejemplo, HMAC de Stripe).
- **Enumeración de cuentas**: devuelve un error genérico al fallar el login (`__('auth.failed')`) sin revelar si el correo existe o si solo falló la contraseña.
- En el modelo `User`, usa el cast `'password' => 'hashed'` y `#[Hidden(['password', 'remember_token'])]` para garantizar hashing automático y evitar fugas en JSON.

## Al revisar código de IA

- [ ] ¿El login olvida `$request->session()->regenerate()` o el logout olvida `invalidate()` + `regenerateToken()`?
- [ ] ¿Se excluyen rutas del middleware CSRF en `bootstrap/app.php` sin una firma criptográfica equivalente?
- [ ] ¿Los tokens de Sanctum se crean con `['*']` y sin `expiresAt`?
- [ ] ¿Falta rate limiting en login, registro o endpoints de emisión de tokens?
- [ ] ¿La respuesta de error en login distingue entre "usuario no existe" y "contraseña incorrecta"?

## Referencias

- [Laravel Docs: Authentication](https://laravel.com/docs/13.x/authentication)
- [Laravel Docs: Laravel Sanctum](https://laravel.com/docs/13.x/sanctum)
- [Laravel Docs: CSRF Protection](https://laravel.com/docs/13.x/csrf)
