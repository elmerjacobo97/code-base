---
title: Next.js
description: App Router, Server y Client Components, Cache Components, Server Actions, seguridad, metadata, imágenes y producción en Next.js 16.
order: 0
---

Next.js es el framework de React para aplicaciones completas: enrutamiento por carpetas, renderizado en el servidor, caché, mutaciones y optimizaciones de producción. Su idea central es que **la frontera entre estático y dinámico está a nivel de componente, no de ruta**: una misma página puede tener un _static shell_ que llega al instante, datos cacheados que se revalidan solos y secciones dinámicas que llegan por streaming.

> **Versión de referencia**
>
> Este manual asume **Next.js 16.x** con el **App Router**, React 19.2+, Node.js 20.9+ y TypeScript 5.1+. Turbopack es el bundler por defecto. El modelo de caché principal es **Cache Components** (`cacheComponents: true`); las notas incluyen el modelo anterior (`fetch` con `cache`, `unstable_cache`, segment config) para proyectos que aún no lo activan. Si el proyecto está en Next.js 14 o 15, revisa primero la nota de [Cache Components](/nextjs/cache/cache-components/).

## Ruta recomendada

1. **Fundamentos del App Router**: rutas, layouts y navegación → Server y Client Components → datos y streaming.
2. **Caché y renderizado**: Cache Components y `use cache` → revalidación y etiquetas → static shell y navegación instantánea.
3. **Mutaciones, API y seguridad**: Server Actions y formularios → Route Handlers y Proxy → seguridad y autenticación.
4. **Producción**: metadata y SEO → imágenes, fuentes y scripts → errores, testing y despliegue.

## Qué no cubre

- **Pages Router**: este manual es solo App Router.
- **Arquitectura de carpetas** (por features, módulos, capas): cada proyecto la decide; documéntala en su `AGENTS.md`.
- **Librerías concretas** de autenticación, ORM, estado global o animación: tienen su propia sección si se usan en el proyecto.
- **Temas de nicho** como internacionalización, PWA, multi-tenant o micro-frontends: consulta la [documentación oficial](https://nextjs.org/docs).

La teoría de React que Next.js da por supuesta (componentes, Efectos, formularios con Actions, Server Components) está en la sección de [React](/react/). Estas notas se centran en lo que **Next.js añade o cambia**.
