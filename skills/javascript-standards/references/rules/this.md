# this

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/this/

## Buenas prácticas

- Usa arrow functions para callbacks dentro de métodos.
- Para pasar un método como callback, envuélvelo en una arrow function o usa `.bind(instance)`.
- No uses arrow functions como métodos de objetos literales si necesitas `this` del objeto.

## Seguridad y rendimiento

- Crear una arrow function en cada render (React) o cada iteración tiene un coste mínimo; prioriza claridad salvo que un profiler indique lo contrario.
- Guarda la referencia de `.bind()` si luego necesitas `removeEventListener`: cada `bind` crea una función nueva.

## Checklist de revisión

- [ ] ¿Se pasa un método de clase como callback sin `bind` ni arrow function?
- [ ] ¿Hay arrow functions como métodos de objetos que usan `this`?
- [ ] ¿Usa `const self = this`? Es un patrón antiguo; una arrow function lo sustituye.
