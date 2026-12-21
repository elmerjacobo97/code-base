---
title: UX para usuarios no técnicos
description: Principios de claridad, retroalimentación, prevención de errores y lenguaje sencillo para que un producto sea fácil de usar sin saber de tecnología.
level: fundamento
tags: [ux, usabilidad, lenguaje-claro, heuristicas, accesibilidad-cognitiva]
updatedOn: 2026-12-21
order: 2
---

## Qué es

Hay una accesibilidad que no se mide con un contraste ni con un lector de pantalla: la **claridad**. Una aplicación puede cumplir WCAG y aun así ser imposible de usar para alguien que no es técnico, que está cansado, que tiene prisa o que lee en su segundo idioma. A eso se le llama **accesibilidad cognitiva**, y beneficia a todos.

## Cómo funciona

```mermaid
flowchart LR
  A["Persona con un objetivo"] --> B["¿Sabe dónde está y qué puede hacer?"]
  B --> C["Actúa"]
  C --> D["¿Recibe respuesta clara de lo que pasó?"]
  D -- Error --> E["¿Sabe cómo corregirlo?"]
  D -- Éxito --> F["¿Sabe qué sigue?"]
```

Dos marcos conocidos lo resumen:

- **Las 10 heurísticas de usabilidad de Nielsen**: visibilidad del estado del sistema, coincidencia con el mundo real, control y libertad del usuario, consistencia, prevención de errores, reconocer en lugar de recordar, flexibilidad, diseño minimalista, ayudar a reconocer y recuperarse de errores, y ayuda y documentación.
- **Objetivos de accesibilidad cognitiva del W3C (COGA)**: entender qué es cada cosa y cómo usarla, encontrar lo que se necesita, contenido claro, evitar errores y saber corregirlos, mantener la atención, no depender de la memoria, ofrecer ayuda y permitir adaptar.

## Uso correcto

Un mensaje de error que ayuda:

```text
Bad:  "Error 422"      "Operación fallida"      "Datos inválidos"
Good: "No pudimos guardar tu pedido porque falta la dirección de entrega.
       Escríbela y vuelve a intentarlo."
```

Un botón que dice lo que hace, no lo que es:

```tsx
// Bad
<button>Aceptar</button>

// Good: tells the consequence
<button>Eliminar factura</button>
```

Un estado vacío que orienta:

```tsx
// Bad
<p>Sin datos</p>

// Good
<p>Todavía no tienes facturas. <a href="/facturas/nueva">Crea tu primera factura</a></p>
```

## Ejemplo real

Un flujo de pago donde cada paso lleva lo que necesita, se puede volver atrás y confirma antes de cobrar:

```tsx
function CheckoutStep({ step, total }: { step: number; total: number }) {
	return (
		<>
			<p>Paso {step} de {total}</p>
			<h1>Revisa tu pedido</h1>
			<OrderSummary />
			<button type="button" onClick={goBack}>Volver a la dirección</button>
			<button type="submit">Pagar $49,00</button>
		</>
	);
}
```

## Buenas prácticas

- **Lenguaje claro**: palabras comunes, frases cortas, una idea por frase, lo importante primero; explica el vocabulario técnico o evítalo.
- **Dile siempre dónde está y qué pasó**: títulos descriptivos, pasos numerados, confirmación visible tras cada acción.
- **Retroalimentación inmediata** a cada acción (guardado, error, carga) en un lugar y con un estilo consistentes.
- **Previene antes de corregir**: valores por defecto razonables, formatos de ejemplo, restricciones visibles, confirmación en acciones irreversibles.
- **Errores que se pueden reparar**: di qué falló, por qué y cómo arreglarlo; **no borres lo que el usuario escribió**.
- **Siempre una salida**: botón Volver, Cancelar y Deshacer; no atrapes al usuario en un flujo.
- **No dependas de la memoria**: cada paso muestra lo que necesita del anterior; evita pedir datos que ya diste.
- **Sin prisa artificial**: evita cuentas atrás y sesiones que caducan sin aviso; permite guardar el avance.
- **Consistencia**: lo mismo se llama igual y se ve igual en toda la aplicación; sigue las convenciones de la plataforma.
- **Menos es más**: quita lo irrelevante; una pantalla, una tarea principal.

## Errores comunes

```text
Bad:  "Autenticación fallida. Verifique sus credenciales e intente nuevamente."
Good: "El correo o la contraseña no coinciden. Revísalos o restablece tu contraseña."
```

```tsx
// Bad: icons without text, the user has to guess
<button><TrashIcon /></button>

// Good: text (or at least an accessible name and a visible tooltip)
<button><TrashIcon aria-hidden="true" /> Eliminar</button>
```

```tsx
// Bad: a destructive action with no confirmation or undo
<button onClick={deleteAccount}>Eliminar cuenta</button>
```

## Seguridad y rendimiento

- Un mensaje demasiado claro puede revelar datos: en el inicio de sesión no digas si fue el correo o la contraseña lo que falló.
- Los dark patterns (opciones engañosas, botones de cancelar escondidos) son un fallo de accesibilidad **y** ético; evítalos.
- La claridad también es rendimiento: menos pasos y menos errores significan menos abandono.

## Al revisar código de IA

- [ ] ¿Los mensajes de error explican **qué pasó y cómo arreglarlo** (no "Error" o un código)?
- [ ] ¿Hay botones genéricos ("Aceptar", "OK") o solo íconos sin texto?
- [ ] ¿Los estados vacíos, de carga y de éxito están diseñados?
- [ ] ¿Las acciones destructivas piden confirmación o permiten deshacer?
- [ ] ¿El texto usa jerga interna o términos técnicos que un cliente no entendería?

## Referencias

- [Nielsen Norman Group: 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [W3C: Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/)
- [GOV.UK Design System: Error message](https://design-system.service.gov.uk/components/error-message/)
