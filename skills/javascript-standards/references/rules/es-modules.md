# Módulos (ES Modules)

Referencia: https://codebase.elmerjacobo.dev/javascript/modulos/es-modules/

## Buenas prácticas

- Prefiere **named exports**: permiten autocompletado y renombrado seguro. Usa `default` solo si el framework lo exige (p. ej. páginas de Next.js).
- Un módulo, una responsabilidad.
- Evita archivos "barrel" (`index.js` que reexporta todo) en carpetas grandes: dificultan el tree shaking y crean ciclos.

## Seguridad y rendimiento

- `import()` dinámico reduce el bundle inicial y mejora el LCP.
- Nunca construyas la ruta de un `import()` con datos del usuario.
- Importa solo lo que usas (`import { debounce } from 'lodash-es'`) para que el tree shaking funcione.

## Checklist de revisión

- [ ] ¿Mezcla `require` e `import` en el mismo proyecto?
- [ ] ¿Importa librerías enteras para usar una función?
- [ ] ¿Ejecuta lógica al importar el módulo?
- [ ] ¿Introduce dependencias circulares?
