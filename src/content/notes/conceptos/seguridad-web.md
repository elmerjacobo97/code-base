---
title: Seguridad web y OWASP
description: Los fallos más frecuentes (IDOR, XSS, CSRF, SQL injection y fugas de secretos) y cómo cerrarlos de raíz.
level: fundamento
tags: [seguridad, owasp, xss, csrf, sql-injection, secretos]
updatedOn: 2026-12-18
order: 1
---

## Qué es

La **seguridad web** protege datos y acciones frente a entradas maliciosas y accesos no autorizados. Más del 80% de las vulnerabilidades reales en aplicaciones web provienen de cinco fallos clásicos (OWASP Top 10): **control de acceso roto (IDOR)**, **inyección (SQL/comandos)**, **XSS**, **CSRF** y **secretos expuestos**.

## Cómo funciona

La regla base es **nunca confiar en el cliente**: cualquier parámetro de URL, cabecera HTTP, cookie, cuerpo JSON o archivo subido puede ser manipulado por un atacante. Toda comprobación real de identidad, permisos y validación debe ocurrir en el servidor.

```mermaid
flowchart TD
  A["Petición externa<br/>(no confiable)"] --> B{"1. Autenticación<br/>¿Quién es?"}
  B -- "No" --> E1["401 Unauthorized"]:::err
  B -- "Sí" --> C{"2. Autorización<br/>¿Puede tocar este recurso?"}
  C -- "No" --> E2["403 Forbidden"]:::err
  C -- "Sí" --> D{"3. Validación + escape<br/>¿Datos seguros?"}
  D -- "No" --> E3["400 / 422"]:::err
  D -- "Sí" --> OK["Ejecutar con consultas parametrizadas"]:::ok
```

## Uso correcto

Evitar XSS insertando texto seguro (`textContent`), y evitar inyección SQL usando consultas parametrizadas:

```ts
// Safe DOM rendering: textContent never parses HTML or <script>
const heading = document.createElement('h2');
heading.textContent = comment.authorName;

// Safe SQL: parameterized query separates SQL structure from user data
const rows = await db.query('SELECT id, total FROM orders WHERE user_id = $1 AND status = $2', [
	userId,
	status,
]);
```

## Ejemplo real

Cabeceras HTTP mínimas de defensa en profundidad y cookies seguras de sesión:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'
Set-Cookie: session_id=...; HttpOnly; Secure; SameSite=Lax; Path=/
```

- `HttpOnly`: impide que JavaScript (`document.cookie`) lea la cookie de sesión si ocurre un XSS.
- `Secure`: la cookie solo viaja por HTTPS.
- `SameSite=Lax` + token CSRF: bloquea peticiones maliciosas iniciadas desde otro sitio (CSRF).

## Buenas prácticas

- Comprueba **propiedad o permisos** en cada lectura y escritura de recursos (`/orders/:id`): que un usuario esté autenticado no significa que pueda acceder a los pedidos de otro (IDOR).
- Guarda secretos (claves API, tokens de base de datos, secretos JWT) en variables de entorno o un gestor de secretos, **nunca** en el repositorio ni en variables públicas del frontend (`NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`).
- Si necesitas renderizar HTML proveniente del usuario (Markdown, editores ricos), sanitízalo con una librería probada (como DOMPurify) antes de inyectarlo.
- Aplica rate limiting en login, recuperación de contraseña y endpoints costosos.

## Errores comunes

```ts
// Bad: XSS via innerHTML with untrusted input
bioElement.innerHTML = user.bio;

// Good: plain text, or sanitize explicitly if HTML is genuinely required
bioElement.textContent = user.bio;
```

```ts
// Bad: SQL injection via template string interpolation
await db.query(`DELETE FROM sessions WHERE token = '${token}'`);

// Good: bound parameter
await db.query('DELETE FROM sessions WHERE token = $1', [token]);
```

```ts
// Bad: leaking private server secret to the client bundle
const secretKey = import.meta.env.VITE_STRIPE_SECRET_KEY;

// Good: keep secrets strictly on server-only runtime environment variables
const secretKey = process.env.STRIPE_SECRET_KEY;
```

## Seguridad y rendimiento

- Un secreto subido una sola vez a un commit de Git debe considerarse **comprometido**: borrarlo en un commit posterior no basta, hay que **rotar la clave** de inmediato.
- Usa algoritmos de hashing lentos diseñados para contraseñas (`Argon2id` o `bcrypt`), nunca `SHA-256` ni `MD5`.
- Valida el tamaño máximo de payloads y archivos subidos en el servidor y en el proxy inverso para frenar denegación de servicio (DoS).

## Al revisar código de IA

- [ ] ¿Usa `innerHTML`, `dangerouslySetInnerHTML`, `v-html` o `{@html}` con contenido sin sanitizar?
- [ ] ¿Construye consultas SQL o comandos shell (`exec(...)`) interpolando variables del usuario?
- [ ] ¿Falta comprobación de permisos sobre el recurso (solo comprueba que hay sesión)?
- [ ] ¿Desactiva CORS con `Access-Control-Allow-Origin: *` junto con `credentials: true` o ignora verificación TLS (`rejectUnauthorized: false`)?
- [ ] ¿Hardcodea claves, contraseñas o tokens de ejemplo dentro del código?

## Referencias

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [MDN: Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)
