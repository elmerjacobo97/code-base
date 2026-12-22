# Custom Properties, tokens y temas

Referencia: https://codebase.elmerjacobo.dev/css/moderno/custom-properties-y-tokens/

## Buenas prácticas

- Mantén dos capas de tokens: **paleta base** en `:root` y **tokens semánticos** (`--color-bg`, `--color-surface`, `--color-text`, `--color-danger`) que son los únicos que consumen los componentes.
- Declara siempre `color-scheme` en `:root` (y en el selector del tema activo) para que scrollbars, checkboxes, inputs y autofill respeten el modo oscuro/claro.
- Usa `oklch()` para escalas de color perceptualmente uniformes y `color-mix(in oklch, ...)` para derivar transparencias, bordes y estados `hover`/`active`.
- Proporciona valores de fallback en `var(--token, fallback)` solo cuando una variable sea opcional de un componente (por ejemplo `--card-padding`), no para ocultar tokens rotos del sistema de diseño.
- Si el usuario puede alternar tema manualmente, aplica el atributo de tema con un script bloqueante mínimo en `<head>` antes del primer pintado para evitar el parpadeo blanco (FOUC).

## Seguridad y rendimiento

- Cambiar una Custom Property en `:root` dispara recálculo de estilos en todos los descendientes que la hereden; para valores que cambian en cada frame (como coordenadas del ratón), asígnalos en el contenedor más específico posible, nunca en `:root`.
- Nunca interpoles entrada de usuario sin validar dentro de atributos `style="--bg: ..."` (riesgo de CSS injection / exfiltración vía `url(...)`).

## Checklist de revisión

- [ ] ¿Los componentes usan valores hexadecimales o escalas crudas (`--gray-800`, `#1f2937`) en lugar de tokens semánticos (`--color-surface`)?
- [ ] ¿Falta `color-scheme` en un sitio con tema oscuro, dejando scrollbars o inputs nativos en blanco?
- [ ] ¿Duplica reglas `[data-theme="dark"] .componente` por toda la hoja en lugar de reasignar variables semánticas?
- [ ] ¿Actualiza variables CSS en `:root` en eventos de `mousemove` o `scroll` en lugar de acotarlas al elemento local?
