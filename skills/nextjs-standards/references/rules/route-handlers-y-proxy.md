# Route Handlers, Proxy y tareas en segundo plano

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/route-handlers-y-proxy/

## Buenas prácticas

- **Server Action para las mutaciones de tu propia UI; Route Handler** para webhooks, clientes externos, endpoints públicos o respuestas en streaming.
- **No llames a tus Route Handlers desde Server Components**: añade una petición de servidor sin necesidad; llama a la función de datos.
- **Valida y autentica en cada handler**: son endpoints públicos y la documentación los marca para auditar con especial cuidado.
- **Usa `redirects` de `next.config.ts` primero** para redirecciones simples; Proxy cuando necesites datos de la petición o lógica compleja.
- **Mantén Proxy ligero**: nada de consultas lentas. Sirve para cabeceras, reescrituras, redirecciones y comprobaciones **optimistas** (por ejemplo, ¿hay cookie de sesión?).
- **Divide la lógica de Proxy en módulos** y impórtalos desde el único `proxy.ts`.
- **Usa `after()` para trabajo que puede fallar** (logs, analítica). Para trabajo que **debe completarse** (emails, pagos) usa una cola o un job duradero: `after` no reintenta y se detiene si el servidor termina.
- **Prefiere el nombre `proxy`** (export con nombre) aunque uses export por defecto; el codemod `middleware-to-proxy` renombra archivo y función.

## Seguridad y rendimiento

- **Todo Route Handler es una puerta de entrada**: valida entradas, autentica, limita la frecuencia y no devuelve registros enteros.
- **Proxy no es una solución completa de sesión ni de autorización**: no sustituye las comprobaciones junto a los datos. La excepción son las rutas **estáticas**: se generan en el build, sin sesión, así que una comprobación en la DAL no corre en cada petición y la documentación recomienda protegerlas con Proxy.
- **Un CSP con nonce exige renderizado dinámico**: Proxy lo genera por petición, y una página estática no puede llevarlo. Es un coste de rendimiento a sopesar.
- **Los webhooks necesitan idempotencia**: el proveedor reintenta, así que procesa cada evento una sola vez (por ejemplo, guardando su id).
- `after` corre en el mismo proceso y respeta `maxDuration`: no es una cola.

## Checklist de revisión

- [ ] ¿Se usa un Route Handler para algo que una Server Action resolvía mejor, o al revés?
- [ ] ¿Los handlers validan entrada y autentican, o confían en quien llama?
- [ ] ¿El webhook verifica la firma sobre el cuerpo crudo antes de procesar?
- [ ] ¿Hay `middleware.ts` o `export function middleware` en un proyecto Next.js 16?
- [ ] ¿Proxy hace consultas lentas o actúa como única autorización?
- [ ] ¿Se usa `after()` para trabajo crítico que no debe perderse?
