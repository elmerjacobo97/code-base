# Principios y WCAG 2.2

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/principios-y-wcag/

## Buenas prácticas

- **Apunta a WCAG 2.2 nivel AA** como objetivo por defecto; el W3C recomienda adoptar 2.2 como objetivo de conformidad.
- **Accesibilidad desde el diseño**, no al final: arreglar contraste y estructura después cuesta mucho más.
- **Usa HTML nativo primero.** Resuelve por sí solo muchos criterios de nivel A.
- **Prueba con personas reales** cuando puedas; ningún checklist lo sustituye.
- **Trata WCAG como el suelo, no el techo.** Cumplir un criterio no garantiza que algo sea usable.

## Seguridad y rendimiento

- Muchas normativas y contratos referencian WCAG; el nivel exigido es una decisión de política. Confirma qué aplica a tu cliente o país.
- La accesibilidad mejora el SEO y la usabilidad general: encabezados claros, texto alternativo y títulos únicos benefician a todos.
- Las animaciones y el contenido móvil sin control pueden causar mareo o convulsiones: respeta las preferencias del usuario.

## Checklist de revisión

- [ ] ¿La interfaz se puede completar **solo con teclado**?
- [ ] ¿El texto y los componentes de UI cumplen contraste (4.5:1 y 3:1)?
- [ ] ¿Los objetivos táctiles o de clic miden al menos 24×24 px (idealmente más en móvil)?
- [ ] ¿Hay acciones que solo se pueden hacer arrastrando?
- [ ] ¿El proceso pide al usuario repetir datos o recordar contraseñas sin permitir pegar o gestor de contraseñas?
