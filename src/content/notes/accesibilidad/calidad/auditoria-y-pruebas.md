---
title: Auditoría y pruebas
description: Cómo comprobar la accesibilidad con herramientas automáticas, prueba manual de teclado y lectores de pantalla, y una checklist para cada cambio.
level: intermedio
tags: [auditoria, axe, lighthouse, lector-de-pantalla, testing]
updatedOn: 2026-12-21
order: 1
---

## Qué es

Las herramientas automáticas **detectan una parte** de los problemas (alt ausente, contraste, etiquetas). El resto, como un orden de foco absurdo o un anuncio confuso, solo lo encuentra **una persona usando la interfaz**. Una auditoría útil combina las dos.

## Cómo funciona

```mermaid
flowchart LR
  A["Código"] --> B["Lint: jsx-a11y"]
  B --> C["Tests: Testing Library + axe"]
  C --> D["Lighthouse / axe en el navegador"]
  D --> E["Teclado + lector de pantalla"]
  E --> F["Personas reales"]
```

- **Estática**: `eslint-plugin-jsx-a11y` revisa JSX antes de ejecutar nada.
- **Automática en ejecución**: axe-core y Lighthouse revisan el DOM real.
- **Manual**: solo teclado, zoom al 200 %, lector de pantalla.
- Una puntuación del 100 % **no garantiza** usabilidad.

## Uso correcto

Lint en el proyecto (configuración plana):

```js
// eslint.config.js
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default [jsxA11y.flatConfigs.recommended];
```

Consultas de Testing Library que además comprueban accesibilidad (se escriben por rol y etiqueta):

```tsx
await user.click(screen.getByRole('button', { name: /guardar/i }));
expect(await screen.findByRole('status')).toHaveTextContent(/guardado/i);
```

## Ejemplo real

Una pasada manual de 5 minutos antes de dar un cambio por bueno:

1. **Teclado**: recorre con Tab y Shift+Tab; ¿llegas a todo? ¿se ve el foco? ¿puedes cerrar los modales con Esc?
2. **Zoom**: amplía al 200 % y reduce el ancho a 320 px; ¿se lee todo y no hay scroll horizontal?
3. **Lector de pantalla**: prueba un flujo completo con uno (NVDA con Firefox o Chrome, VoiceOver con Safari, TalkBack con Chrome en Android); ¿cada control anuncia nombre, rol y estado?
4. **Automático**: ejecuta Lighthouse o axe y revisa lo que reporta.
5. **Preferencias**: prueba con modo oscuro, con "reducir movimiento" y con alto contraste.

## Buenas prácticas

- **Automatiza lo automatizable** (lint y axe en CI) y **no te fíes solo de eso**.
- **Prueba solo con teclado** cada flujo nuevo antes de integrarlo.
- **Prueba con un lector de pantalla real** al menos los flujos críticos (registro, pago, formulario principal).
- **Usa las herramientas de accesibilidad del navegador** (árbol de accesibilidad en DevTools) para ver el nombre y el rol que recibe una asistiva.
- **Incluye accesibilidad en la definición de "terminado"** de cada tarea o spec: criterios de aceptación como "se puede completar solo con teclado".
- **Prueba con personas** con discapacidad cuando sea posible; revela lo que ninguna herramienta ve.

## Errores comunes

```text
Bad:  "Lighthouse da 100, está accesible."
Good: "Lighthouse da 100 y además lo probé con teclado y VoiceOver."
```

```tsx
// Bad: asserting by implementation detail, hides accessibility problems
screen.getByTestId('submit-button');

// Good: if it cannot be found by role and name, probably neither can a person using assistive tech
screen.getByRole('button', { name: /enviar/i });
```

## Seguridad y rendimiento

- Lighthouse en el navegador mide una sola página en un estado concreto: revisa también estados (errores, modales abiertos, menús desplegados).
- Las pruebas con lectores de pantalla difieren entre combinaciones de navegador y lector; usa pares estándar.
- No subas capturas o grabaciones de pruebas con datos reales de usuarios.

## Al revisar código de IA

- [ ] ¿Existen reglas de `jsx-a11y` activas y el CI las ejecuta?
- [ ] ¿Los tests usan consultas por rol y etiqueta?
- [ ] ¿El cambio se probó con teclado, zoom y al menos un lector de pantalla?
- [ ] ¿Los criterios de aceptación incluyen accesibilidad?
- [ ] ¿Se revisaron los estados que Lighthouse no ve (errores, modales, estados vacíos)?

## Referencias

- [web.dev: Accessibility auditing](https://web.dev/articles/accessibility-auditing-react)
- [eslint-plugin-jsx-a11y](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)
- [W3C: Easy Checks](https://www.w3.org/WAI/test-evaluate/preliminary/)
- [Nota de React: Testing y accesibilidad](/react/calidad/testing-y-accesibilidad/)
