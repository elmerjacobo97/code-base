# Hooks personalizados y useReducer

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/hooks-personalizados-y-reducer/

## Buenas prácticas

- **Extrae un hook cuando haya lógica con estado repetida**, no por estética. Tres líneas que solo usa un componente no necesitan hook.
- **Nombra por intención**: `useOnlineStatus`, `useDebouncedValue`; evita `useData` o `useStuff`.
- **Un hook, una responsabilidad.** Si devuelve diez cosas, es un componente disfrazado.
- **Usa `useReducer`** cuando varias acciones modifican el mismo estado o la siguiente depende de reglas. Con un valor simple, `useState` basta.
- **Nombra las acciones por lo que pasó** (`added`, `removed`), no por la mutación (`setItems`).

## Seguridad y rendimiento

- Un hook que lee `localStorage`/`sessionStorage` expone esos datos a cualquier script de la página (XSS): no guardes tokens de sesión ahí; usa cookies `HttpOnly`.
- `JSON.parse` sobre datos del almacenamiento puede fallar o devolver una forma inesperada: envuélvelo en `try/catch` y valida con un schema (Zod).
- Si un hook crea suscripciones (listeners, timers), debe limpiarlas en el cleanup del Efecto.

## Checklist de revisión

- [ ] ¿Los hooks se llaman siempre en el mismo orden (sin `if`, bucles ni `return` previos)?
- [ ] ¿El reducer es puro y devuelve estado nuevo sin mutar?
- [ ] ¿Hay `useXxx` que no llaman a ningún hook (debería ser una función normal)?
- [ ] ¿El hook limpia sus suscripciones y no depende de `window` durante el render?
- [ ] ¿Se usa `useReducer` para algo que es un solo valor booleano?
