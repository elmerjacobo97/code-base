---
title: Laravel
description: Arquitectura, convenciones y fundamentos de Laravel en PHP moderno.
order: 0
---

Laravel es un framework web de **PHP** basado en convención sobre configuración. Su núcleo gira alrededor del **Service Container**, un ciclo de vida de peticiones bien definido, **Eloquent ORM** para datos y herramientas integradas para seguridad, colas y testing.

> **Laravel moderno (11–13) frente a código legacy**
>
> Mucho código generado por IA sigue la estructura antigua de Laravel 10 (`Kernel.php`, `RouteServiceProvider` o `$casts` como propiedad). Desde Laravel 11 el núcleo se configura en `bootstrap/app.php` y los modelos y el container usan `casts()` y atributos PHP. Esta sección toma Laravel 13 como referencia.

## Ruta recomendada

1. **Fundamentos**: ciclo de vida → service container → rutas y controladores → middleware.
2. **Base de datos**: migraciones → Eloquent → relaciones y N+1 → consultas y transacciones.
3. **Seguridad**: validación con Form Requests → autorización con policies → autenticación y Sanctum.
4. **Colas**: colas y jobs.
5. **Testing**: Feature tests, factories y fakes.
