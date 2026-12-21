---
title: Accesibilidad
description: Cómo construir interfaces que cualquier persona pueda percibir, operar y entender, con WCAG 2.2 como base.
order: 0
---

Accesibilidad es que **cualquier persona pueda usar tu producto**: quien usa lector de pantalla, solo teclado, zoom, poca visión, daltonismo, un móvil con una mano, o simplemente no es técnica y se pierde con una interfaz confusa. No es un extra para casos raros: es la calidad base de una interfaz.

> **La IA genera interfaces bonitas e inaccesibles**
>
> El código que genera un agente suele verse bien y fallar en lo básico: `div` con `onClick`, botones de solo ícono sin nombre, `outline: none`, gris claro sobre blanco, `placeholder` en lugar de etiqueta. Cada nota de esta sección termina con una checklist para auditarlo.

## Qué errores son los más comunes

El análisis [WebAIM Million 2026](https://webaim.org/projects/million/) (un millón de páginas de inicio) encontró que seis categorías suman el 96 % de los errores detectados:

| Error | Páginas afectadas |
| --- | --- |
| Texto con poco contraste | 83.9 % |
| Imágenes sin texto alternativo | 53.1 % |
| Campos de formulario sin etiqueta | 51 % |
| Enlaces vacíos | 46.3 % |
| Botones vacíos | 30.6 % |
| Idioma del documento ausente | 13.5 % |

Casi todo se arregla con HTML correcto, no con más código.

## Ruta recomendada

1. **Fundamentos**: principios y WCAG 2.2 → HTML semántico → ARIA y nombres accesibles.
2. **Interacción**: teclado y foco → formularios y errores → diálogos y anuncios.
3. **Diseño y UX**: color, tipografía y movimiento → UX para usuarios no técnicos.
4. **Calidad**: auditoría y pruebas.

> **Alcance actual**
>
> Esta primera fase cubre la web. Móvil nativo (VoiceOver, TalkBack, Flutter, React Native) queda para una segunda fase.
