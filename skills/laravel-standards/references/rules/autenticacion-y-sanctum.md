# Autenticación y Sanctum

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/autenticacion-y-sanctum/

## Buenas prácticas

- Para SPAs en el mismo dominio (o subdominio), usa autenticación por **cookies HttpOnly + CSRF** de Sanctum en lugar de guardar tokens en `localStorage` (donde un XSS podría robarlos).
- Al cerrar sesión, invalida la sesión y regenera el token CSRF (`$request->session()->invalidate()` y `$request->session()->regenerateToken()`).
- Emite tokens API con `abilities` concretas y `expiresAt`; evita crear tokens con `['*']` sin caducidad.
- Protege los endpoints de login, registro y reset de contraseña con **rate limiting** (`throttle`).

## Seguridad y rendimiento

- **CSRF**: nunca desactives la protección CSRF en `routes/web.php`, salvo en webhooks externos que verifiques mediante firma criptográfica (por ejemplo, HMAC de Stripe).
- **Enumeración de cuentas**: devuelve un error genérico al fallar el login (`__('auth.failed')`) sin revelar si el correo existe o si solo falló la contraseña.
- En el modelo `User`, usa el cast `'password' => 'hashed'` y `#[Hidden(['password', 'remember_token'])]` para garantizar hashing automático y evitar fugas en JSON.

## Checklist de revisión

- [ ] ¿El login olvida `$request->session()->regenerate()` o el logout olvida `invalidate()` + `regenerateToken()`?
- [ ] ¿Se excluyen rutas del middleware CSRF en `bootstrap/app.php` sin una firma criptográfica equivalente?
- [ ] ¿Los tokens de Sanctum se crean con `['*']` y sin `expiresAt`?
- [ ] ¿Falta rate limiting en login, registro o endpoints de emisión de tokens?
- [ ] ¿La respuesta de error en login distingue entre "usuario no existe" y "contraseña incorrecta"?
