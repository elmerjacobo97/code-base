---
title: Fetch, timeouts y AbortController
description: Manejo correcto de respuestas HTTP con fetch, cancelación de peticiones obsoletas y timeouts con AbortSignal.
level: intermedio
tags: [fetch, abort-controller, http, asincronia]
updatedOn: 2026-12-18
order: 5
---

## Qué es

`fetch()` es la API estándar para peticiones HTTP en navegador y Node.js. Tiene dos trampas frecuentes: **no rechaza la promesa en respuestas 4xx/5xx** y **no tiene timeout por defecto**. `AbortController` y `AbortSignal.timeout()` resuelven la cancelación y los límites de tiempo de forma estándar.

## Cómo funciona

Una promesa de `fetch()` solo se rechaza por fallos de red, CORS bloqueado o cancelación (`AbortError`). Un `404` o un `500` **resuelven** la promesa con `response.ok === false`.

```mermaid
flowchart TD
  A["fetch(url, { signal })"] --> B{"¿Hubo respuesta HTTP?"}
  B -- "Error de red / AbortError / Timeout" --> C["Promesa rechazada (catch)"]:::err
  B -- "Respuesta recibida" --> D{"response.ok (200–299)?"}
  D -- "No (4xx / 5xx)" --> E["Lanzar error explícito"]:::err
  D -- "Sí" --> F["Leer body: response.json()"]:::ok
```

Cuando un usuario escribe rápido en un buscador, una petición antigua puede llegar **después** que la más reciente (**race condition**). Pasar un `AbortSignal` y abortar la petición anterior garantiza que solo la última respuesta actualice la interfaz.

## Uso correcto

```js
async function fetchJson(url, { timeoutMs = 8000, signal } = {}) {
	const timeoutSignal = AbortSignal.timeout(timeoutMs);
	const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

	const response = await fetch(url, {
		headers: { Accept: 'application/json' },
		signal: combinedSignal,
	});

	if (!response.ok) {
		throw new Error(`HTTP ${response.status} on ${url}`);
	}

	return response.json();
}
```

## Ejemplo real

Buscador incremental que cancela peticiones anteriores para evitar que resultados obsoletos pisen los nuevos:

```js
let activeController = null;

async function searchCatalog(query) {
	activeController?.abort();
	activeController = new AbortController();

	try {
		const results = await fetchJson(`/api/search?q=${encodeURIComponent(query)}`, {
			signal: activeController.signal,
		});
		renderResults(results);
	} catch (error) {
		// Ignore expected cancellation when a newer search started
		if (error instanceof DOMException && error.name === 'AbortError') return;
		showSearchError(error);
	}
}
```

## Buenas prácticas

- Comprueba siempre `response.ok` antes de llamar a `response.json()` (un `502` suele devolver HTML, provocando un `SyntaxError` confuso si intentas parsearlo como JSON).
- Define siempre un timeout (`AbortSignal.timeout(ms)`) en llamadas a APIs externas o backends propios.
- Usa `AbortSignal.any([userSignal, AbortSignal.timeout(8000)])` cuando necesites combinar cancelación manual (al desmontar un componente) con timeout.
- Codifica URLs y parámetros de query con `new URL()` + `URLSearchParams` (o `encodeURIComponent`), nunca por concatenación directa.

## Errores comunes

```js
// Bad: assumes fetch throws on 404/500 and has no timeout
async function getUser(id) {
	const res = await fetch(`/api/users/${id}`);
	return res.json(); // parses error page or returns error payload as user
}

// Good: checks response.ok and enforces a timeout
async function getUser(id) {
	const res = await fetch(`/api/users/${encodeURIComponent(id)}`, {
		signal: AbortSignal.timeout(5000),
	});
	if (!res.ok) throw new Error(`Failed to load user (${res.status})`);
	return res.json();
}
```

```js
// Bad: showing an error toast when a request was intentionally aborted on unmount
catch (error) {
	showToast('Error al cargar datos');
}

// Good: distinguish AbortError from real failures
catch (error) {
	if (error instanceof DOMException && error.name === 'AbortError') return;
	showToast('Error al cargar datos');
}
```

## Seguridad y rendimiento

- **Fuga de credenciales (`credentials: 'include'`)**: no envíes cookies a orígenes externos que no confíes; por defecto `fetch` usa `same-origin`.
- **Cuerpo no consumido en Node.js**: si descartas una respuesta en un servidor sin leer el body, llama `await response.body?.cancel()` para liberar el socket de conexión.
- En React/SPAs, aborta siempre peticiones en el cleanup de `useEffect` para evitar actualizaciones tras desmontar o condiciones de carrera.

## Al revisar código de IA

- [ ] ¿Se llama a `res.json()` sin comprobar antes `if (!res.ok)`?
- [ ] ¿Falta timeout (`AbortSignal.timeout`) en llamadas a servicios externos?
- [ ] ¿Hay un buscador o filtro reactivo sin `AbortController` para cancelar respuestas lentas?
- [ ] ¿Se interpolan valores del usuario en URLs sin `encodeURIComponent` / `URLSearchParams`?

## Referencias

- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [MDN: AbortSignal.timeout()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
