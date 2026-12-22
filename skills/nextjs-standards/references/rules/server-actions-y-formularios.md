# Server Actions y formularios

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/server-actions-y-formularios/

## Buenas prácticas

- **Usa acciones para mutar, no para leer**: las lecturas van en Server Components (se despachan de una en una y sin caché).
- **Valida, autentica y autoriza dentro de cada acción**, aunque el formulario solo se renderice en una página protegida (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- **Modela los errores esperados como valor** (`{ fieldErrors }`, `{ message }`) y lanza solo ante fallos inesperados, que irán al `error.tsx` más cercano.
- **Devuelve solo lo que la UI pinta** (`{ success: true }`), nunca el registro de la base de datos.
- **Elige la revalidación según la necesidad**: `updateTag` si el usuario debe ver su cambio ya, `revalidatePath` para una ruta concreta, `refresh` si el dato vive fuera del caché (ver [Revalidación y etiquetas](/nextjs/cache/revalidacion-y-tags/)).
- **Muestra el estado de envío** con `pending` de `useActionState` o `useFormStatus` en un componente hijo del formulario, y deja el HTML nativo (`required`, `type`, `autocomplete`, `<label>`).
- **Mantén la acción delgada** y delega la lógica y la autorización en una capa de datos `server-only`.
- **Ofrece un camino de reintento** ante "Failed to find Server Action": un cliente con la versión anterior puede invocar un ID que ya no existe tras un deploy.

## Seguridad y rendimiento

- **Una Server Action es un endpoint POST público**: cualquiera que pueda enviar la misma petición puede invocarla. El renderizado condicional del formulario **no** es una barrera de seguridad.
- **Protecciones del framework**: comprueba que `Origin` coincide con `Host` (o `X-Forwarded-Host`) y limita el cuerpo a 1 MB. Con proxies o CDN distintos del dominio público, configura `experimental.serverActions.allowedOrigins`; para cuerpos mayores, `bodySizeLimit`.
- **IDs cifrados y código muerto eliminado**: las referencias a acciones se cifran en el build y las acciones sin uso se quitan del bundle del cliente. Los IDs rotan como máximo cada 14 días.
- Las variables que una acción **inline captura de su ámbito** (closure) se cifran antes de ir al cliente. Con varias instancias autoalojadas fija `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` con la misma clave en todas. No cuentes con el cifrado para proteger secretos.
- **Limita la frecuencia** en acciones costosas (envío de emails, escrituras) para evitar abuso.

## Checklist de revisión

- [ ] ¿Cada acción comprueba sesión y propiedad del recurso, o solo confía en el id recibido?
- [ ] ¿Las entradas se validan con un esquema en la acción?
- [ ] ¿Los errores esperados se devuelven como valor y no se lanzan?
- [ ] ¿La acción devuelve un registro completo en lugar de lo que la UI necesita?
- [ ] ¿La revalidación va antes de `redirect` y usa `updateTag` o `revalidatePath` según el caso?
- [ ] ¿Se llama a la acción con `Promise.all` o dentro de `useEffect` sin `startTransition`?
