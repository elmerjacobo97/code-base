# Revalidación y etiquetas de caché

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/revalidacion-y-tags/

## Buenas prácticas

- **Prefiere etiquetas a rutas**: `revalidateTag`/`updateTag` apuntan a los datos exactos; `revalidatePath` puede invalidar de más.
- **Usa `updateTag` en formularios y ajustes** donde el usuario espera ver su cambio al instante; `revalidateTag(tag, 'max')` para contenido que tolera un pequeño retraso (blog, catálogo).
- **Nombra las etiquetas con un patrón estable** (`posts`, `post-${id}`): son sensibles a mayúsculas y admiten hasta 256 caracteres. Una misma etiqueta en varias funciones las revalida a la vez.
- **Combina `cacheLife('max')` con una etiqueta** para contenido de CMS, y deja que el webhook dispare la revalidación en lugar de refrescar por reloj.
- **Revalida antes de `redirect`**: `redirect` lanza una excepción y el código posterior no se ejecuta.
- **Protege los endpoints de revalidación** con un secreto comparado en tiempo constante o con la firma del proveedor.

## Seguridad y rendimiento

- **Un endpoint de revalidación sin autenticar permite a cualquiera vaciar tu caché**: exige un secreto.
- **Invalidar una ruta entera con `revalidatePath` en un sitio grande** regenera mucho más de lo necesario.
- **Con varias instancias** (autoalojado), la invalidación por etiqueta necesita un _cache handler_ compartido; en serverless, el caché en memoria no persiste entre peticiones.
- Una acción que no llama a ninguna de estas APIs devuelve solo su valor: **la ruta actual no se re-renderiza**.

## Checklist de revisión

- [ ] ¿`revalidateTag` lleva el segundo argumento (`'max'`)?
- [ ] ¿Se usa `updateTag` fuera de una Server Action?
- [ ] ¿La revalidación va antes de `redirect`?
- [ ] ¿Cada función cacheada de la que depende una mutación tiene su `cacheTag`?
- [ ] ¿El webhook de revalidación valida un secreto o una firma?
- [ ] ¿Se usa `revalidatePath('/')` o rutas amplias donde bastaba una etiqueta?
