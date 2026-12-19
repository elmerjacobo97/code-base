---
title: Event loop
description: Cómo JavaScript ejecuta código asíncrono con un solo hilo.
level: fundamento
tags: [event-loop, asincronia, microtasks]
updatedOn: 2026-12-18
order: 1
---

## Qué es

JavaScript ejecuta tu código en **un solo hilo**. El **event loop** es el mecanismo que permite hacer trabajo asíncrono (red, temporizadores, eventos) sin bloquear: delega la espera al entorno (navegador o Node.js) y ejecuta el callback cuando el hilo queda libre.

## Cómo funciona

```mermaid
flowchart TD
  CS["Call stack<br/>(código síncrono)"] -- "fetch, setTimeout, eventos" --> API["APIs del entorno<br/>(navegador / Node)"]
  API -- "promesa resuelta" --> MQ["Cola de microtasks<br/>(then, await, queueMicrotask)"]:::info
  API -- "timer, evento, I/O" --> TQ["Cola de tasks<br/>(setTimeout, click)"]
  MQ -- "1º: todas" --> CS
  TQ -- "2º: una por vuelta" --> CS
```

En cada vuelta:

1. Ejecuta el código síncrono hasta vaciar el **call stack**.
2. Ejecuta **todas** las microtasks pendientes (incluidas las que se añaden mientras tanto).
3. El navegador puede **renderizar**.
4. Toma **una** task de la cola y vuelve al paso 1.

## Uso correcto

Predecir el orden de ejecución:

```js
console.log('1 sync');
setTimeout(() => console.log('4 task'), 0);
Promise.resolve().then(() => console.log('3 microtask'));
console.log('2 sync');
// 1 sync → 2 sync → 3 microtask → 4 task
```

## Ejemplo real

Procesar una lista enorme congela la interfaz porque nunca se libera el hilo. Dividirla en trozos deja renderizar entre medias:

```js
async function processInChunks(items, processItem, chunkSize = 500) {
	for (let start = 0; start < items.length; start += chunkSize) {
		items.slice(start, start + chunkSize).forEach(processItem);
		await new Promise((resolve) => setTimeout(resolve, 0)); // yield to the browser
	}
}
```

## Buenas prácticas

- Mantén las tareas síncronas cortas (menos de ~50 ms) para no bloquear la interfaz.
- Mueve cálculos pesados a un **Web Worker** (navegador) o `worker_threads` (Node).
- `setTimeout(fn, 0)` no significa "inmediato": significa "después de las microtasks y de las tasks ya encoladas".

## Errores comunes

```js
// Bad: synchronous busy loop blocks everything, including clicks and rendering
const end = Date.now() + 3000;
while (Date.now() < end) {}

// Good: wait without blocking
await new Promise((resolve) => setTimeout(resolve, 3000));
```

```js
// Bad: recursive microtasks starve rendering (the page freezes)
function loop() {
	Promise.resolve().then(loop);
}
```

## Seguridad y rendimiento

- Un hilo bloqueado empeora el **INP** (Interaction to Next Paint) de Core Web Vitals.
- En Node.js, un cálculo síncrono pesado bloquea **todas** las peticiones del servidor, no solo una.
- **ReDoS**: nunca construyas `new RegExp(userInput)` sin escapar caracteres especiales ni uses regex con cuantificadores anidados sobre entrada externa; un input malicioso puede congelar el event loop.
- Usa la pestaña Performance de DevTools para encontrar "long tasks".

## Al revisar código de IA

- [ ] ¿Hay bucles o cálculos pesados síncronos en manejadores de eventos o rutas de servidor?
- [ ] ¿Usa APIs síncronas de Node (`readFileSync`, `execSync`) dentro de un request?
- [ ] ¿Usa `setTimeout` para "esperar a que algo cargue" en lugar de esperar la promesa real?

## Referencias

- [MDN: Event loop](https://developer.mozilla.org/es/docs/Web/JavaScript/Event_loop)
- [Jake Archibald: Tasks, microtasks, queues and schedules](https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/)
