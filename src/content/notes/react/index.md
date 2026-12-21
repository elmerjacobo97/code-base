---
title: React
description: Componentes, estado, efectos, rendimiento, datos, testing y las APIs de React 19 (acciones, Server Components y Server Functions).
order: 0
---

React describe la interfaz como **una función del estado**: dado un estado, devuelve JSX. Cuando el estado cambia, React vuelve a ejecutar la función, compara el resultado con el anterior y actualiza solo el DOM que cambió. Casi todos los bugs de React nacen de romper esa idea: guardar estado duplicado, mutar objetos o usar Efectos para cosas que se calculan al renderizar.

> **Versión de referencia**
>
> Este manual asume **React 19.x** (19.2 añadió `useEffectEvent` y `<Activity>`; 19.3 estabilizó `<ViewTransition>` y los Fragment Refs) y TypeScript. Si usas Next.js, los ejemplos de Server Components y Server Functions aplican tal cual con el App Router.

## Ruta recomendada

1. **Fundamentos**: componentes y JSX → estado y renderizado → Efectos → refs y contexto.
2. **Hooks y rendimiento**: hooks personalizados y `useReducer` → memoización y React Compiler → transiciones, Suspense y `<Activity>`.
3. **React 19 y servidor**: formularios y acciones → Server Components y Server Functions.
4. **Datos, carga y calidad**: datos y estado del servidor → bundle y carga de código → testing y accesibilidad.
