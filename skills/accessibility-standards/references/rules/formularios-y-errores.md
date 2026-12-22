# Formularios y errores

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/formularios-y-errores/

## Buenas prácticas

- **Una etiqueta visible por campo**, siempre asociada con `for`/`id` (o `useId` en React). El `placeholder` es solo una pista de ejemplo.
- **Ayuda con `aria-describedby`**, y no metas instrucciones largas en la etiqueta.
- **Errores en texto claro**, junto al campo, que digan qué pasó y cómo corregirlo. Nunca solo color, ícono o borde rojo.
- **Valida al salir del campo o al enviar**, no en cada tecla; limpia el error en cuanto se corrige.
- **Mueve el foco** al resumen de errores (o al primer campo inválido) tras un envío fallido.
- **No borres la entrada** al mostrar errores y no pidas lo mismo dos veces en el mismo proceso (3.3.7).
- **Previene errores graves**: en pagos, borrados y datos importantes, ofrece revisar, confirmar o deshacer.
- **Usa `autocomplete` correcto** y permite **pegar** en campos de contraseña o código.
- **Valida siempre también en el servidor**; la validación del navegador es solo experiencia de usuario.

## Seguridad y rendimiento

- Bloquear el pegado o el autocompletado en contraseñas y códigos **perjudica a la seguridad y a la accesibilidad**.
- Los mensajes de error no deben revelar si un usuario existe ("este correo no está registrado" en el login).
- La validación del cliente se puede saltar: valida y autoriza siempre en el servidor.

## Checklist de revisión

- [ ] ¿Cada `input` tiene un `<label>` asociado (no solo `placeholder` o `aria-label`)?
- [ ] ¿Los errores son texto, están junto al campo y enlazados con `aria-describedby`?
- [ ] ¿Tras un envío fallido el foco va al resumen o al primer error, sin borrar lo escrito?
- [ ] ¿Se usa `autoComplete` y se permite pegar?
- [ ] ¿Las acciones destructivas o de pago piden confirmación o permiten deshacer?
