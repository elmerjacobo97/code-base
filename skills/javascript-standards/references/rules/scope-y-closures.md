# Scope y closures

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/scope-y-closures/

## Buenas prácticas

- Usa `const` por defecto y `let` solo si reasignas. Evita `var`.
- Usa closures para encapsular estado privado en lugar de variables globales.
- Mantén los scopes pequeños: declara la variable lo más cerca posible de su uso.

## Seguridad y rendimiento

- Nunca uses `eval()`, `new Function()` ni `setTimeout("código")` con strings: permiten ejecución arbitraria de código y rompen optimizaciones del motor.
- Un closure mantiene vivas en memoria las variables que referencia. Si guardas closures en listeners o caches globales sin limpiarlos, provocas **fugas de memoria**.
- Elimina listeners (`removeEventListener`) y temporizadores al desmontar componentes.

## Checklist de revisión

- [ ] ¿Aparece `var`? Sustitúyelo por `let`/`const`.
- [ ] En React: ¿un `useEffect` o `useCallback` lee estado que no está en sus dependencias?
- [ ] ¿Se registran listeners o intervalos sin limpieza?
