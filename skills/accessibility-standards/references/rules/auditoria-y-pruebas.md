# Auditoría y pruebas

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/calidad/auditoria-y-pruebas/

## Buenas prácticas

- **Automatiza lo automatizable** (lint y axe en CI) y **no te fíes solo de eso**.
- **Prueba solo con teclado** cada flujo nuevo antes de integrarlo.
- **Prueba con un lector de pantalla real** al menos los flujos críticos (registro, pago, formulario principal).
- **Usa las herramientas de accesibilidad del navegador** (árbol de accesibilidad en DevTools) para ver el nombre y el rol que recibe una asistiva.
- **Incluye accesibilidad en la definición de "terminado"** de cada tarea o spec: criterios de aceptación como "se puede completar solo con teclado".
- **Prueba con personas** con discapacidad cuando sea posible; revela lo que ninguna herramienta ve.

## Seguridad y rendimiento

- Lighthouse en el navegador mide una sola página en un estado concreto: revisa también estados (errores, modales abiertos, menús desplegados).
- Las pruebas con lectores de pantalla difieren entre combinaciones de navegador y lector; usa pares estándar.
- No subas capturas o grabaciones de pruebas con datos reales de usuarios.

## Checklist de revisión

- [ ] ¿Existen reglas de `jsx-a11y` activas y el CI las ejecuta?
- [ ] ¿Los tests usan consultas por rol y etiqueta?
- [ ] ¿El cambio se probó con teclado, zoom y al menos un lector de pantalla?
- [ ] ¿Los criterios de aceptación incluyen accesibilidad?
- [ ] ¿Se revisaron los estados que Lighthouse no ve (errores, modales, estados vacíos)?
