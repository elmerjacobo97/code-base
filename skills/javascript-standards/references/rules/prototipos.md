# Prototipos y clases

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/prototipos/

## Buenas prácticas

- Prefiere **funciones y módulos** por defecto; reserva `class` para subclases de `Error`, recursos con ciclo de vida propio o APIs que lo exijan (evita `this` frágil y mejora el tree-shaking).
- Cuando necesites instancias, usa `class` con campos privados `#` en lugar de manipular `prototype` a mano.
- Prefiere **composición** sobre herencia profunda: más de 2 niveles suele ser una señal de diseño frágil.

## Seguridad y rendimiento

- **Prototype pollution**: fusionar JSON externo en objetos (`merge(target, userInput)`) puede escribir en `__proto__` y alterar todos los objetos. Valida claves o usa `Object.create(null)` / `Map` para diccionarios.
- Usa `Object.hasOwn(obj, key)` en lugar de `key in obj` (que recorre la cadena de prototipos) o `obj.hasOwnProperty(key)` (que falla en objetos `Object.create(null)` o con claves sobreescritas).
- No cambies el prototipo de un objeto ya creado (`Object.setPrototypeOf`): los motores lo desoptimizan.

## Checklist de revisión

- [ ] ¿Modifica prototipos nativos (`Array.prototype`, `String.prototype`)?
- [ ] ¿Hace deep merge de datos externos sin filtrar `__proto__`, `constructor`, `prototype`?
- [ ] ¿Crea jerarquías de herencia donde bastaría una función o composición?
