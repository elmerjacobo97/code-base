# Validación con Form Requests

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/validacion/

## Buenas prácticas

- Un Form Request por acción (`StorePostRequest`, `UpdatePostRequest`).
- Valida **tipo y límites**: `string`, `integer`, `max`, `in`, `Rule::enum`. Solo `required` no basta.
- Usa `$request->validated()` o `$request->safe()->only([...])`, nunca `$request->all()`.
- Valida también lo que recibes de APIs externas y webhooks, no solo de formularios.

## Seguridad y rendimiento

- La validación del frontend es UX; la del servidor es **seguridad**. Siempre ambas, nunca solo la primera.
- Limita longitudes (`max`) para evitar payloads enormes en base de datos y logs.
- Reglas como `unique` y `exists` hacen consultas: no repitas la misma consulta en el controlador.

## Checklist de revisión

- [ ] ¿Usa `$request->all()` o `$request->input()` sin validar?
- [ ] ¿`authorize()` devuelve `true` sin comprobar nada?
- [ ] ¿Las reglas validan tipo y longitud, no solo presencia?
- [ ] ¿`unique` ignora el registro actual al actualizar?
- [ ] ¿Valida archivos por tipo real y tamaño?
