---
title: Principios y WCAG 2.2
description: Los cuatro principios de accesibilidad, los niveles A, AA y AAA, y los criterios nuevos de WCAG 2.2 que más afectan al diseño y al código.
level: fundamento
tags: [wcag, accesibilidad, principios, niveles]
updatedOn: 2026-12-21
order: 1
---

## Qué es

**WCAG** (Web Content Accessibility Guidelines) es el estándar del W3C para accesibilidad web. Se organiza en cuatro principios, **POUR**, y en criterios de éxito con nivel **A**, **AA** o **AAA**. La versión actual es **WCAG 2.2** (Recomendación del 12 de diciembre de 2024).

## Cómo funciona

```mermaid
flowchart TD
  P["POUR"] --> A["Perceptible"]
  P --> B["Operable"]
  P --> C["Comprensible"]
  P --> D["Robusto"]
  A --> A1["Alternativas de texto, contraste, zoom"]
  B --> B1["Teclado, foco, tiempo, tamaño del objetivo"]
  C --> C1["Lenguaje claro, errores, comportamiento predecible"]
  D --> D1["HTML válido, nombre, rol y valor"]
```

- **Perceptible**: la información se puede percibir (ver, oír o leer por otros medios).
- **Operable**: toda la interfaz se maneja con teclado y otros dispositivos, sin trampas de foco.
- **Comprensible**: el contenido y el comportamiento son predecibles y los errores se explican.
- **Robusto**: funciona con tecnologías de asistencia actuales y futuras.
- **Niveles**: A es lo mínimo, AA es el objetivo práctico para la mayoría de sitios y AAA es el máximo. El W3C **no recomienda exigir AAA completo** como política general de un sitio.

## Uso correcto

Criterios de WCAG 2.2 que conviene recordar al diseñar y programar:

| Criterio | Nivel | Qué exige |
| --- | --- | --- |
| 1.4.3 Contraste (mínimo) | AA | Texto 4.5:1; texto grande 3:1 |
| 1.4.11 Contraste no textual | AA | Componentes y estados de UI 3:1 |
| 2.4.7 Foco visible | AA | El foco del teclado se ve |
| 2.4.11 Foco no oculto (mínimo) | AA | El elemento enfocado no queda tapado por otro contenido |
| 2.5.7 Movimientos de arrastre | AA | Todo lo que se arrastra tiene una alternativa sin arrastrar |
| 2.5.8 Tamaño del objetivo (mínimo) | AA | Objetivos de al menos 24×24 píxeles CSS (con excepciones) |
| 3.3.7 Entrada redundante | A | No pedir otra vez lo que ya se escribió en el mismo proceso |
| 3.3.8 Autenticación accesible (mínimo) | AA | No obligar a recordar, transcribir ni resolver un acertijo para entrar, salvo alternativa |

WCAG 2.2 **eliminó** el criterio 4.1.1 (Análisis sintáctico). `2.4.13 Foco con apariencia` existe, pero es **AAA**.

## Ejemplo real

Convertir el criterio en una decisión de diseño. El criterio 2.5.8 se resuelve con tamaño mínimo y relleno, sin cambiar el dibujo del ícono:

```css
.icon-button {
	min-inline-size: 24px;
	min-block-size: 24px;
	padding: 0.75rem; /* the visible icon stays small, the target grows */
}

@media (pointer: coarse) {
	.icon-button {
		min-inline-size: 48px;
		min-block-size: 48px;
	}
}
```

## Buenas prácticas

- **Apunta a WCAG 2.2 nivel AA** como objetivo por defecto; el W3C recomienda adoptar 2.2 como objetivo de conformidad.
- **Accesibilidad desde el diseño**, no al final: arreglar contraste y estructura después cuesta mucho más.
- **Usa HTML nativo primero.** Resuelve por sí solo muchos criterios de nivel A.
- **Prueba con personas reales** cuando puedas; ningún checklist lo sustituye.
- **Trata WCAG como el suelo, no el techo.** Cumplir un criterio no garantiza que algo sea usable.

## Errores comunes

```tsx
// Bad: "accessible" because the automatic score is 100, never tested with a keyboard
<div className="card" onClick={open}>Ver detalle</div>
```

```tsx
// Good: native element, keyboard and screen reader work without extra code
<button type="button" className="card" onClick={open}>
	Ver detalle
</button>
```

## Seguridad y rendimiento

- Muchas normativas y contratos referencian WCAG; el nivel exigido es una decisión de política. Confirma qué aplica a tu cliente o país.
- La accesibilidad mejora el SEO y la usabilidad general: encabezados claros, texto alternativo y títulos únicos benefician a todos.
- Las animaciones y el contenido móvil sin control pueden causar mareo o convulsiones: respeta las preferencias del usuario.

## Al revisar código de IA

- [ ] ¿La interfaz se puede completar **solo con teclado**?
- [ ] ¿El texto y los componentes de UI cumplen contraste (4.5:1 y 3:1)?
- [ ] ¿Los objetivos táctiles o de clic miden al menos 24×24 px (idealmente más en móvil)?
- [ ] ¿Hay acciones que solo se pueden hacer arrastrando?
- [ ] ¿El proceso pide al usuario repetir datos o recordar contraseñas sin permitir pegar o gestor de contraseñas?

## Referencias

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Novedades en WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [Principios de accesibilidad (POUR)](https://www.w3.org/WAI/fundamentals/accessibility-principles/)
- [Niveles de conformidad](https://www.w3.org/WAI/WCAG22/Understanding/conformance)
