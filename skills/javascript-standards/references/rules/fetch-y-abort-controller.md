# Fetch, timeouts y AbortController

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/fetch-y-abort-controller/

## Buenas prácticas

- Comprueba siempre `response.ok` antes de llamar a `response.json()` (un `502` suele devolver HTML, provocando un `SyntaxError` confuso si intentas parsearlo como JSON).
- Define siempre un timeout (`AbortSignal.timeout(ms)`) en llamadas a APIs externas o backends propios.
- Usa `AbortSignal.any([userSignal, AbortSignal.timeout(8000)])` cuando necesites combinar cancelación manual (al desmontar un componente) con timeout.
- Codifica URLs y parámetros de query con `new URL()` + `URLSearchParams` (o `encodeURIComponent`), nunca por concatenación directa.

## Seguridad y rendimiento

- **Fuga de credenciales (`credentials: 'include'`)**: no envíes cookies a orígenes externos que no confíes; por defecto `fetch` usa `same-origin`.
- **Cuerpo no consumido en Node.js**: si descartas una respuesta en un servidor sin leer el body, llama `await response.body?.cancel()` para liberar el socket de conexión.
- En React/SPAs, aborta siempre peticiones en el cleanup de `useEffect` para evitar actualizaciones tras desmontar o condiciones de carrera.

## Checklist de revisión

- [ ] ¿Se llama a `res.json()` sin comprobar antes `if (!res.ok)`?
- [ ] ¿Falta timeout (`AbortSignal.timeout`) en llamadas a servicios externos?
- [ ] ¿Hay un buscador o filtro reactivo sin `AbortController` para cancelar respuestas lentas?
- [ ] ¿Se interpolan valores del usuario en URLs sin `encodeURIComponent` / `URLSearchParams`?
