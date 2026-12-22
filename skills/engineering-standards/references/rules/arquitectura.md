# Arquitectura y diseño de software

Referencia: https://codebase.elmerjacobo.dev/conceptos/arquitectura/

## Buenas prácticas

- **Regla de tres (no abstraigas antes de tiempo)**: espera a tener al menos dos o tres casos reales antes de crear una abstracción genérica. Una mala abstracción cuesta mucho más que un poco de duplicación.
- **Empuja el I/O hacia los bordes**: recibe datos ya cargados en funciones puras de dominio y devuelve resultados; deja las consultas y llamadas de red en la capa de aplicación/infraestructura.
- **Organiza por funcionalidad (feature/vertical slice)** cuando el proyecto crezca: mantener juntos el controlador, la validación, los tests y el servicio de `billing/` facilita navegar y borrar código obsoleto.
- **Dependencias en una sola dirección**: la capa HTTP/UI conoce la lógica de negocio; la lógica de negocio nunca debe importar `Request`, `Response` ni componentes de UI.
- **Código legible antes que "listo"**: usa _early returns_ para evitar anidación profunda, funciones enfocadas y nombres explícitos orientados al dominio (`approveInvoice`, `retryableError`) en lugar de genéricos (`handleData`, `processItem`).

## Seguridad y rendimiento

- **Límites claros reducen bugs de seguridad**: cuando toda entrada pasa por un punto único de validación y autorización (middleware / Form Request / use case), es mucho más difícil dejar un endpoint desprotegido por olvido.
- **Sobreingeniería oculta problemas de rendimiento**: múltiples capas de repositorios genéricos suelen esconder N+1 o impedir consultas específicas optimizadas en SQL.

## Checklist de revisión

- [ ] ¿La IA generó interfaces `IFooRepository`, factories y clases abstractas para algo que solo tiene una implementación?
- [ ] ¿O al revés: metió validación, consultas SQL, reglas de negocio y envíos de correo todo dentro de un solo handler o componente?
- [ ] ¿La lógica de dominio importa detalles del framework HTTP (`Request`, cookies, headers)?
- [ ] ¿Creó una jerarquía de herencia de 3+ niveles donde bastaba composición o funciones puras?
