---
title: Introducción
description: TypeScript añade tipos estáticos a JavaScript para detectar errores antes de ejecutar.
order: 0
---

TypeScript es JavaScript con un sistema de tipos que se comprueba **en compilación** y desaparece al compilar. No cambia cómo se ejecuta el código: solo te avisa antes de que falle.

> **Los tipos no existen en runtime**
>
> Un tipo no valida datos externos. Si un JSON de una API no coincide con tu interfaz, TypeScript no lo detecta. Valida en el borde (por ejemplo con Zod) y deriva los tipos del schema.

## Ruta recomendada

1. Tipos básicos
2. Narrowing
3. Genéricos
4. Utility types
5. tsconfig
6. Uniones discriminadas y exhaustividad
7. Validación en runtime y `satisfies`
8. Tipos avanzados (`keyof`, mapped, conditional)
9. Funciones, callbacks y tipado de errores
10. Módulos, `import type` y declaraciones `.d.ts`
