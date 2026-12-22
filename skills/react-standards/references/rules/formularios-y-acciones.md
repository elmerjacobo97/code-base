# Formularios y acciones

Referencia: https://codebase.elmerjacobo.dev/react/react-19/formularios-y-acciones/

## Buenas prácticas

- **Valida siempre en el servidor** (Zod) aunque el cliente valide: la validación del navegador es UX, no seguridad.
- **Errores esperados como estado**, errores inesperados como excepción hacia un Error Boundary.
- **Usa HTML nativo primero**: `required`, `type="email"`, `autocomplete`, `<label for>`. Es accesible y funciona antes de que cargue JS.
- **Accesibilidad**: enlaza el error con `aria-describedby`, marca `aria-invalid`, anuncia resultados con `role="status"`/`role="alert"` y mueve el foco al primer campo inválido.
- **No desactives el submit para "forzar" validación**; desactívalo solo mientras `isPending` para evitar envíos dobles.
- **Valida al salir del campo (`blur`) o al enviar**, no en cada tecla.

## Seguridad y rendimiento

- Una Server Function es un **endpoint público**: valida los argumentos, **autoriza al usuario** en cada mutación y limita la tasa de peticiones (honeypot, rate limit, CAPTCHA) en formularios abiertos.
- Limita el tamaño del cuerpo (en Next.js: `experimental.serverActions.bodySizeLimit`) si el formulario es solo texto.
- Nunca confíes en campos ocultos para decisiones de seguridad (precios, ids de usuario): el cliente los controla.
- Escapa el contenido que reenvías por correo o HTML; React escapa JSX, pero no las plantillas de email manuales.
- Con `permalink` en `useActionState` y Server Functions, el formulario funciona **antes de hidratar** (mejora progresiva).

## Checklist de revisión

- [ ] ¿Valida en el servidor con un schema, o solo con `required` del navegador?
- [ ] ¿La Action devuelve los valores enviados para no vaciar el formulario tras un error?
- [ ] ¿Hay `onSubmit` con `preventDefault` y `useState` de loading donde bastaba `action` + `isPending`?
- [ ] ¿La Server Function comprueba autenticación y autorización?
- [ ] ¿Los errores tienen `aria-describedby`/`aria-invalid` y el estado final se anuncia (`role="status"`)?
- [ ] ¿El módulo `'use server'` exporta solo funciones async?
