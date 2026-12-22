# Módulos, import type y declaraciones .d.ts

Referencia: https://codebase.elmerjacobo.dev/typescript/modulos-y-declaraciones/

## Buenas prácticas

- Activa `"verbatimModuleSyntax": true` en `tsconfig.json`: garantiza que los tipos siempre se importen con `import type` y evita dependencias circulares fantasmas.
- Incluye siempre al menos un `import` o `export` en tus archivos de augmentación (`.d.ts`) cuando quieras que actúen como **módulos** y no contaminen el scope global accidentalmente.
- Si necesitas silenciar un error temporalmente por un bug real de terceros, usa `@ts-expect-error` con comentario explicativo (nunca `@ts-ignore`): cuando el problema se resuelva, TypeScript te avisará para borrar el comentario.

## Seguridad y rendimiento

- **Eliminación garantizada en el bundle**: con `import type`, importar un tipo desde un módulo pesado (por ejemplo el SDK del servidor o un esquema grande) garantiza que **0 bytes** de ese módulo entren al bundle del cliente.
- **No pongas `declare module '*'` genérico**: convierte cualquier importación mal escrita en `any`, anulando la verificación de rutas y tipos en todo el proyecto.

## Checklist de revisión

- [ ] ¿La IA metió `// @ts-ignore` o `// @ts-nocheck` en vez de tipar o corregir el problema?
- [ ] ¿Mezcla imports de tipos sin `import type` en un proyecto con Vite, Astro o `verbatimModuleSyntax`?
- [ ] ¿Creó un `declare module '*'` comodín que desactiva tipos para cualquier paquete?
- [ ] ¿Re-exporta tipos con `export { MyType }` en lugar de `export type { MyType }`?
