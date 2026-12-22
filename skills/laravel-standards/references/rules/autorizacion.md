# Autorización con policies

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/autorizacion/

## Buenas prácticas

- Toda ruta que lee o modifica un recurso de un usuario necesita **autorización**, no solo `auth`.
- Una sola fuente de verdad: la regla en la policy, usada desde rutas, controladores y vistas.
- Ocultar un botón en la vista **no** es autorización; la comprobación real va en el servidor.
- Escribe tests que verifiquen el 403 cuando otro usuario intenta la acción.

## Seguridad y rendimiento

- El fallo más común en APIs es el **IDOR**: cambiar el ID en la URL (`/orders/124`) y ver datos de otro usuario. Lo evita la policy o filtrar por el usuario actual.
- Los métodos `before()` de una policy (por ejemplo, admins) se ejecutan antes que todo: úsalos con cuidado.
- Si la policy consulta relaciones, cárgalas antes en listados para no provocar N+1 con `@can`.

## Checklist de revisión

- [ ] ¿Las rutas de recursos tienen autorización además de `auth`?
- [ ] ¿Los listados filtran por el usuario o el tenant actual?
- [ ] ¿La lógica de permisos está duplicada fuera de las policies?
- [ ] ¿Solo oculta botones en la vista sin comprobar en el servidor?
- [ ] ¿Hay tests que prueben el 403?
