---
title: Arquitectura y diseño de software
description: Separación de responsabilidades, cohesión frente a acoplamiento, composición sobre herencia y cómo evitar la sobreingeniería.
level: intermedio
tags: [arquitectura, cohesion, acoplamiento, composicion, patrones]
updatedOn: 2026-12-18
order: 4
---

## Qué es

La **arquitectura de software** son las decisiones estructurales difíciles de cambiar más adelante: cómo divides el sistema en módulos, dónde vive la lógica de negocio y cómo fluyen las dependencias. El objetivo no es acumular patrones, sino **reducir el coste del cambio** a medida que el proyecto crece.

## Cómo funciona

Dos propiedades guían casi toda buena decisión estructural:

- **Alta cohesión**: lo que cambia por el mismo motivo vive junto (por ejemplo, todo el flujo de facturación).
- **Bajo acoplamiento**: cambiar un detalle interno (como el proveedor de correo o la librería HTTP) no obliga a tocar el resto del código.

```mermaid
flowchart TD
  A["Entrada / Transporte<br/>HTTP Controller, CLI, UI"] --> B["Aplicación / Casos de uso<br/>Actions, Services"]
  B --> C["Dominio<br/>Reglas de negocio puras"]:::ok
  B --> D["Infraestructura<br/>BD, HTTP externo, colas, archivos"]:::info
```

El error más común es mezclar las cuatro capas en un controlador o componente UI — o, en el extremo opuesto, crear cinco capas de interfaces vacías para un CRUD trivial.

## Uso correcto

Separar la regla de negocio pura de la infraestructura (base de datos, correo, HTTP) hace que sea trivial de leer y probar:

```ts
// Pure domain logic: deterministic, no DB, no network, trivial to test
export function calculateInvoiceTotal(
	items: readonly { unitPriceCents: number; quantity: number }[],
	taxRate: number,
): { subtotalCents: number; taxCents: number; totalCents: number } {
	const subtotalCents = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
	const taxCents = Math.round(subtotalCents * taxRate);
	return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}
```

## Ejemplo real

Preferir **composición** (inyectar pequeñas piezas intercambiables) sobre jerarquías profundas de herencia:

```ts
interface Notifier {
	send(recipient: string, message: string): Promise<void>;
}

// Composes behavior via dependency injection instead of subclassing OrderService
export class OrderFulfillment {
	constructor(
		private readonly notifier: Notifier,
		private readonly clock: () => Date = () => new Date(),
	) {}

	async complete(order: { id: string; customerEmail: string }): Promise<Date> {
		const completedAt = this.clock();
		await this.notifier.send(order.customerEmail, `Pedido ${order.id} completado.`);
		return completedAt;
	}
}
```

## Buenas prácticas

- **Regla de tres (no abstraigas antes de tiempo)**: espera a tener al menos dos o tres casos reales antes de crear una abstracción genérica. Una mala abstracción cuesta mucho más que un poco de duplicación.
- **Empuja el I/O hacia los bordes**: recibe datos ya cargados en funciones puras de dominio y devuelve resultados; deja las consultas y llamadas de red en la capa de aplicación/infraestructura.
- **Organiza por funcionalidad (feature/vertical slice)** cuando el proyecto crezca: mantener juntos el controlador, la validación, los tests y el servicio de `billing/` facilita navegar y borrar código obsoleto.
- **Dependencias en una sola dirección**: la capa HTTP/UI conoce la lógica de negocio; la lógica de negocio nunca debe importar `Request`, `Response` ni componentes de UI.
- **Código legible antes que "listo"**: usa _early returns_ para evitar anidación profunda, funciones enfocadas y nombres explícitos orientados al dominio (`approveInvoice`, `retryableError`) en lugar de genéricos (`handleData`, `processItem`).

## Errores comunes

```ts
// Bad: god controller mixing validation, SQL, business rules and third-party HTTP
async function checkoutHandler(req: Request, res: Response) {
	// 250 lines mixing req.body, Stripe SDK, SQL updates and email templates
}

// Good: thin handler delegates to a focused use case
async function checkoutHandler(req: Request, res: Response) {
	const input = checkoutSchema.parse(req.body);
	const receipt = await completeCheckout(input, req.user);
	return res.status(201).json(receipt);
}
```

```ts
// Bad: premature abstraction — Interface + AbstractBase + Factory for a single implementation
interface IUserFormatterFactory {
	create(): AbstractUserFormatter;
}

// Good: a plain function until a second real implementation exists
export function formatUserName(user: { firstName: string; lastName: string }): string {
	return `${user.firstName} ${user.lastName}`.trim();
}
```

## Seguridad y rendimiento

- **Límites claros reducen bugs de seguridad**: cuando toda entrada pasa por un punto único de validación y autorización (middleware / Form Request / use case), es mucho más difícil dejar un endpoint desprotegido por olvido.
- **Sobreingeniería oculta problemas de rendimiento**: múltiples capas de repositorios genéricos suelen esconder N+1 o impedir consultas específicas optimizadas en SQL.

## Al revisar código de IA

- [ ] ¿La IA generó interfaces `IFooRepository`, factories y clases abstractas para algo que solo tiene una implementación?
- [ ] ¿O al revés: metió validación, consultas SQL, reglas de negocio y envíos de correo todo dentro de un solo handler o componente?
- [ ] ¿La lógica de dominio importa detalles del framework HTTP (`Request`, cookies, headers)?
- [ ] ¿Creó una jerarquía de herencia de 3+ niveles donde bastaba composición o funciones puras?

## Referencias

- [Sandi Metz: The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction)
- [Martin Fowler: Software Architecture Guide](https://martinfowler.com/architecture/)
