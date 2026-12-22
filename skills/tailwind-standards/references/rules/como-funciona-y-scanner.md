# Cómo funciona y el scanner estático

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/como-funciona-y-scanner/

## Buenas prácticas

- Escribe siempre **nombres de clase completos y literales** (`bg-red-500`, `grid-cols-3`), nunca fragmentos concatenados (`bg-${tone}-500` o `grid-cols-${count}`).
- Usa un diccionario tipado (`Record<Variant, string>`) para elegir entre un conjunto cerrado de estilos.
- Para valores verdaderamente dinámicos en runtime (colores del usuario, coordenadas), usa **Custom Properties** (`style="--bar-width: 64%"` + `w-(--bar-width)`).
- En monorepos o paquetes compartidos dentro de `node_modules`, declara `@source` explícitamente en tu CSS principal; evita `@source inline(...)` (safelist) salvo que sea estrictamente necesario.

## Seguridad y rendimiento

- El CSS final de Tailwind suele pesar menos de 15 KB comprimido porque solo incluye utilidades usadas; abusar de safelists o valores arbitrarios innecesarios infla el archivo y empeora el render inicial.
- Si inyectas un valor dinámico en `style="--brand: ..."`, valídalo antes en el servidor (por ejemplo contra un regex de color hex) para evitar inyección de propiedades CSS.

## Checklist de revisión

- [ ] ¿Construye clases con interpolación de strings (`bg-${color}-500`, `col-span-${n}`, `text-${size}`)?
- [ ] ¿Añade `@source inline(...)` o `safelist` gigante en lugar de un mapa de clases literales?
- [ ] ¿Crea un `tailwind.config.js` con `content: [...]` en un proyecto Tailwind v4 donde ya es automático?
- [ ] ¿Usa un valor de base de datos sin validar dentro de `style="..."`?
