# Errores, testing y despliegue

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/errores-testing-y-despliegue/

## Buenas prácticas

- **Pon varios `error.tsx`** en segmentos independientes: un fallo en el panel no tumba la navegación.
- **Añade `global-error.tsx` y `not-found.tsx`** en producción, con UI accesible (`role="alert"`, botón de reintento).
- **Reporta los errores** a un servicio de seguimiento desde `error.tsx`.
- **Prefiere pruebas E2E** (Playwright, Cypress) para Server Components `async`: algunas herramientas de pruebas unitarias aún no los soportan por completo. Reserva Vitest o Jest para utilidades y componentes síncronos.
- **Ejecuta lint y tipos en CI por separado**: `next build` ya no lintea.
- **Analiza el bundle** con `next analyze` (Turbopack) o `@next/bundle-analyzer` (webpack) antes de añadir dependencias pesadas.
- **Mide con Lighthouse en incógnito** y con datos reales (`useReportWebVitals`), no solo con pruebas sintéticas.
- **Añade `instrumentation.ts`** y OpenTelemetry para observar el servidor.
- **Despliega con rolling updates** si hay usuarios en medio de una mutación (ver [Server Actions](/nextjs/servidor/server-actions-y-formularios/)).

## Seguridad y rendimiento

- **Requisitos de Next.js 16**: Node.js 20.9 o superior, TypeScript 5.1 o superior y navegadores modernos (Chrome, Edge y Firefox 111+, Safari 16.4+).
- **Turbopack es el bundler por defecto** en `next dev` y `next build`. Una config de `webpack` personalizada hace fallar el build: migra o usa `--webpack`.
- **Autoalojamiento con varias instancias**: comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` y usa un _cache handler_ compartido si necesitas caché e invalidación coordinadas.
- **Exportación estática** no admite `use cache`: requiere un servidor Node.js, un contenedor Docker o un adaptador de plataforma.
- **No muestres el mensaje original del error en producción**: Next.js lo sustituye por uno genérico con un `digest` para correlacionarlo con los logs del servidor.
- **Las variables `NEXT_PUBLIC_` se fijan en el build**: construir una vez y promocionar entre entornos no cambia su valor.

## Checklist de revisión

- [ ] ¿Hay `error.tsx`, `global-error.tsx` y `not-found.tsx`, y reportan el error?
- [ ] ¿Se lanzan errores para validaciones esperadas en lugar de devolverlos?
- [ ] ¿Se confía en un error boundary para errores en manejadores de eventos?
- [ ] ¿Se prueban Server Components `async` con pruebas unitarias que no los soportan?
- [ ] ¿El proyecto ejecuta lint y tipos en CI, o confía en `next build`?
- [ ] ¿Hay `next lint`, `--turbopack` en los scripts o una config de webpack sin necesidad?
