# Seguridad web y OWASP

Referencia: https://codebase.elmerjacobo.dev/conceptos/seguridad-web/

## Buenas prácticas

- Comprueba **propiedad o permisos** en cada lectura y escritura de recursos (`/orders/:id`): que un usuario esté autenticado no significa que pueda acceder a los pedidos de otro (IDOR).
- Guarda secretos (claves API, tokens de base de datos, secretos JWT) en variables de entorno o un gestor de secretos, **nunca** en el repositorio ni en variables públicas del frontend (`NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`).
- Si necesitas renderizar HTML proveniente del usuario (Markdown, editores ricos), sanitízalo con una librería probada (como DOMPurify) antes de inyectarlo.
- Aplica rate limiting en login, recuperación de contraseña y endpoints costosos.

## Seguridad y rendimiento

- Un secreto subido una sola vez a un commit de Git debe considerarse **comprometido**: borrarlo en un commit posterior no basta, hay que **rotar la clave** de inmediato.
- Usa algoritmos de hashing lentos diseñados para contraseñas (`Argon2id` o `bcrypt`), nunca `SHA-256` ni `MD5`.
- Valida el tamaño máximo de payloads y archivos subidos en el servidor y en el proxy inverso para frenar denegación de servicio (DoS).

## Checklist de revisión

- [ ] ¿Usa `innerHTML`, `dangerouslySetInnerHTML`, `v-html` o `{@html}` con contenido sin sanitizar?
- [ ] ¿Construye consultas SQL o comandos shell (`exec(...)`) interpolando variables del usuario?
- [ ] ¿Falta comprobación de permisos sobre el recurso (solo comprueba que hay sesión)?
- [ ] ¿Desactiva CORS con `Access-Control-Allow-Origin: *` junto con `credentials: true` o ignora verificación TLS (`rejectUnauthorized: false`)?
- [ ] ¿Hardcodea claves, contraseñas o tokens de ejemplo dentro del código?
