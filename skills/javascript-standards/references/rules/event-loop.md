# Event loop

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/event-loop/

## Buenas prácticas

- Mantén las tareas síncronas cortas (menos de ~50 ms) para no bloquear la interfaz.
- Mueve cálculos pesados a un **Web Worker** (navegador) o `worker_threads` (Node).
- `setTimeout(fn, 0)` no significa "inmediato": significa "después de las microtasks y de las tasks ya encoladas".

## Seguridad y rendimiento

- Un hilo bloqueado empeora el **INP** (Interaction to Next Paint) de Core Web Vitals.
- En Node.js, un cálculo síncrono pesado bloquea **todas** las peticiones del servidor, no solo una.
- **ReDoS**: nunca construyas `new RegExp(userInput)` sin escapar caracteres especiales ni uses regex con cuantificadores anidados sobre entrada externa; un input malicioso puede congelar el event loop.
- Usa la pestaña Performance de DevTools para encontrar "long tasks".

## Checklist de revisión

- [ ] ¿Hay bucles o cálculos pesados síncronos en manejadores de eventos o rutas de servidor?
- [ ] ¿Usa APIs síncronas de Node (`readFileSync`, `execSync`) dentro de un request?
- [ ] ¿Usa `setTimeout` para "esperar a que algo cargue" en lugar de esperar la promesa real?
