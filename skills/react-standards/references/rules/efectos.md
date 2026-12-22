# Efectos

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/efectos/

## Buenas prácticas

- **Pregúntate primero si necesitas un Efecto.** Transformar datos para renderizar y responder a eventos del usuario **no** son casos de Efecto.
- **Escribe siempre el cleanup** si el setup suscribe, abre una conexión, crea un timer o añade un listener.
- **No omitas dependencias.** Si una dependencia "molesta" porque dispara de más, cambia el diseño (`useEffectEvent`, mover lógica al evento), no apagues el lint.
- **Un Efecto por sincronización.** Dos responsabilidades distintas son dos Efectos.
- **Mutaciones en el manejador del evento**, no en un Efecto que reacciona al estado.

## Seguridad y rendimiento

- Una petición lanzada en un Efecto arranca **tarde** (tras hidratar) y crea cascadas. Para datos de la página, prefiere Server Components, un loader del framework o una librería de datos (TanStack Query).
- `useEffectEvent` solo se llama **desde Efectos** (u otros Effect Events). No lo pases a hijos, no lo llames en render ni en manejadores, y **no** lo pongas en el array de dependencias.
- Nunca uses `useEffectEvent` para esconder dependencias: es una vía para leer valores "no reactivos", no para silenciar el lint.

## Checklist de revisión

- [ ] ¿Hay `useEffect` que solo hace `setState` a partir de otro estado o props?
- [ ] ¿Cada Efecto con suscripción, timer o fetch devuelve su cleanup o `AbortController`?
- [ ] ¿Hay `// eslint-disable react-hooks/exhaustive-deps`? Casi siempre esconde un bug.
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor?
- [ ] ¿Funciona con `<StrictMode>` sin duplicar peticiones ni listeners?
