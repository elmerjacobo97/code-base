# Code Base — Reglas de Tailwind CSS

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/tailwindcss/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/tailwindcss/

---

## Cómo funciona y el scanner estático

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/como-funciona-y-scanner/

### Buenas prácticas

- Escribe siempre **nombres de clase completos y literales** (`bg-red-500`, `grid-cols-3`), nunca fragmentos concatenados (`bg-${tone}-500` o `grid-cols-${count}`).
- Usa un diccionario tipado (`Record<Variant, string>`) para elegir entre un conjunto cerrado de estilos.
- Para valores verdaderamente dinámicos en runtime (colores del usuario, coordenadas), usa **Custom Properties** (`style="--bar-width: 64%"` + `w-(--bar-width)`).
- En monorepos o paquetes compartidos dentro de `node_modules`, declara `@source` explícitamente en tu CSS principal; evita `@source inline(...)` (safelist) salvo que sea estrictamente necesario.

### Seguridad y rendimiento

- El CSS final de Tailwind suele pesar menos de 15 KB comprimido porque solo incluye utilidades usadas; abusar de safelists o valores arbitrarios innecesarios infla el archivo y empeora el render inicial.
- Si inyectas un valor dinámico en `style="--brand: ..."`, valídalo antes en el servidor (por ejemplo contra un regex de color hex) para evitar inyección de propiedades CSS.

### Checklist de revisión

- [ ] ¿Construye clases con interpolación de strings (`bg-${color}-500`, `col-span-${n}`, `text-${size}`)?
- [ ] ¿Añade `@source inline(...)` o `safelist` gigante en lugar de un mapa de clases literales?
- [ ] ¿Crea un `tailwind.config.js` con `content: [...]` en un proyecto Tailwind v4 donde ya es automático?
- [ ] ¿Usa un valor de base de datos sin validar dentro de `style="..."`?

---

## Componentes vs @apply y @utility

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/componentes-y-apply/

### Buenas prácticas

- **Extrae componentes, no clases `@apply`**: un componente encapsula HTML semántico, props, accesibilidad y estilos en un solo archivo; `@apply` solo oculta las utilidades en otra hoja CSS y dificulta borrar estilos muertos.
- Reserva `@layer components` o `@apply` estrictamente para **HTML que no controlas** (prosa generada desde Markdown/CMS, widgets de terceros) o estilos globales mínimos.
- Usa **`@utility`** (Tailwind v4) cuando necesites una utilidad CSS propia que además pueda combinarse con variantes (`md:scrollbar-none`, `hover:card-glow`).
- En frameworks con estilos _scoped_ (Vue `<style scoped>`, Svelte, Astro `<style>`), evita `@apply` si no has importado `@reference` explícitamente: en v4 cada bloque `<style>` se procesa aislado y `@apply` falla o duplica reglas si no se referencia el tema.

### Seguridad y rendimiento

- Cada bloque `@apply` copia las declaraciones CSS dentro del nuevo selector; repetirlo en decenas de clases aumenta el tamaño del CSS final frente a reutilizar las mismas utilidades atómicas en el marcado.
- No uses `@import "tailwindcss";` dentro de múltiples archivos `<style>` de componentes: duplica toda la hoja base y multiplica el tiempo de build.

### Checklist de revisión

- [ ] ¿La IA creó un archivo `components.css` lleno de `.btn`, `.card`, `.modal` usando `@apply` en vez de extraer componentes?
- [ ] ¿Usa `@apply` dentro de `<style>` de Astro/Vue/Svelte en Tailwind v4 sin `@reference` (o duplicando `@import "tailwindcss"`)?
- [ ] ¿Repite las mismas 15 clases en 6 sitios distintos del mismo archivo sin extraer un componente?
- [ ] ¿Escribe CSS manual para una utilidad reutilizable donde `@utility` en v4 daría soporte automático a variantes (`hover:`, `md:`)?

---

## Clases dinámicas, cn() y variantes

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/clases-dinamicas-y-variants/

### Buenas prácticas

- Usa **`cn()` (`clsx` + `tailwind-merge`)** en componentes reutilizables que acepten `className` o `class` externo; no hace falta envolver cada `<div>` estático que no recibe overrides.
- Modela variantes finitas con un diccionario `as const` / `Record<Variant, string>` o con `cva` (_class-variance-authority_) cuando el componente tenga múltiples ejes (por ejemplo `variant` × `size`).
- Estiliza estados de UI directamente desde atributos semánticos (`aria-[current=page]:*`, `aria-expanded:*`, `data-[state=open]:*`, `disabled:*`, `invalid:*`) en lugar de ternarios anidados en JS.
- Usa `group` / `group/nombre` (grupos nombrados) cuando anides componentes con `group-hover:` para que el hover del hijo no active estilos del padre por accidente.
- Si defines tokens personalizados en `@theme` con nombres ambiguos para `tailwind-merge` (por ejemplo `text-body` frente a `text-danger`), configura `extendTailwindMerge` o evita mezclar prefijos ambiguos.

### Seguridad y rendimiento

- `tailwind-merge` corre en runtime en el cliente (~7 KB gzip): es insignificante en componentes reutilizables, pero evita llamarlo miles de veces por frame en bucles de animaciones o tablas virtualizadas donde las clases son fijas.
- En listas grandes, recuerda usar **grupos nombrados** (`group/row` + `group-hover/row:opacity-100`) en lugar de `group` sin nombre para no acoplar contenedores anidados.

### Checklist de revisión

- [ ] ¿Acepta `className` en un componente reutilizable y lo concatena con `` `... ${className}` `` sin `cn()` / `tailwind-merge`?
- [ ] ¿Escribe ternarios anidados ilegibles para estados que `disabled:*`, `aria-*:` o `data-[state=*]:*` resuelven declarativamente?
- [ ] ¿Anida dos `group` sin nombre, provocando que el hover de un elemento padre dispare efectos en hijos no relacionados?
- [ ] ¿Envuelve en `cn()` cadenas completamente estáticas sin props ni condiciones?

---

## Configuración v4 y @theme

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/configuracion-v4-y-theme/

### Buenas prácticas

- Comprueba `package.json` antes de configurar: en **Tailwind v4** usa `@import "tailwindcss";`, `@theme`, `@custom-variant` y `@tailwindcss/vite` (o `@tailwindcss/postcss`); reserva `tailwind.config.*` y `@tailwind base/components/utilities` solo para proyectos que sigan en **v3**.
- Usa `@theme inline` cuando un token de Tailwind apunte a una CSS variable que cambia según el tema (`:root` vs `[data-theme="dark"]` o `.dark`): evita que el valor quede resuelto de forma estática.
- Define tus **tokens semánticos** (`--color-surface`, `--color-foreground`, `--color-muted`, `--color-danger`) en `@theme` para no esparcir valores arbitrarios (`bg-[#141413]`) por los componentes.
- Personaliza estilos globales de etiquetas (`html`, `body`, `h1`) siempre dentro de `@layer base { ... }`, nunca fuera de capa (en v4 el CSS sin capa pisa todas las utilidades).

### Seguridad y rendimiento

- En Tailwind v4, `@tailwindcss/vite` compila mucho más rápido que el pipeline clásico de PostCSS y ya incluye transformación de sintaxis moderna (nesting, prefijos de navegador, `oklch` fallbacks) sin plugins adicionales.
- Evita usar `@import` de hojas CSS gigantes externas sin envolverlas en una capa si no controlas su especificidad.

### Checklist de revisión

- [ ] ¿La IA generó `tailwind.config.js` y `@tailwind base/components/utilities` en un proyecto con Tailwind v4?
- [ ] ¿Escribió resets globales (`* { margin: 0; padding: 0; }`) fuera de `@layer base`, rompiendo `p-*` y `m-*` en v4?
- [ ] ¿Referenció variables dinámicas de tema dentro de `@theme` sin `inline`, provocando que el cambio de tema no actualice el color?
- [ ] ¿Esparce colores hex arbitrarios (`bg-[#1a1a1a]`) en lugar de definir tokens semánticos en `@theme`?

---

## Dark mode, estados y accesibilidad en Tailwind

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/dark-mode-estados-y-accesibilidad/

### Buenas prácticas

- Prefiere **tokens semánticos** (`bg-surface`, `text-foreground`, `text-muted`, `border-border`) sobre pares repetitivos `bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100`; reserva `dark:` para excepciones puntuales (sombras, opacidad de imágenes o bordes sutiles).
- **Nunca uses `outline-none` / `focus:outline-none`** sin añadir un indicador visible con `focus-visible:outline-2 focus-visible:outline-offset-2` o `focus-visible:ring-2`.
- Añade `motion-reduce:transition-none` o `motion-reduce:animate-none` en elementos con `animate-*` (`animate-bounce`, `animate-spin` decorativo, `animate-pulse`) o transiciones de movimiento (`translate-*`, `scale-*`).
- Usa `transition-colors`, `transition-opacity` o `transition-transform` en lugar de `transition-all`.
- Usa `sr-only` (o `aria-label`) en botones de solo icono y `aria-hidden="true"` en el `<svg>` decorativo; asegura `min-h-11 min-w-11` (`44px`) en controles táctiles de móvil.
- Usa `text-balance` en títulos cortos, `max-w-prose` (`65ch`) en lectura y `tabular-nums` en tablas y contadores.

### Seguridad y rendimiento

- `animate-pulse` o `animate-spin` corriendo indefinidamente en decenas de tarjetas ocultas consume batería y GPU; aplícalos solo a estados de carga reales y desactívalos con `motion-reduce:animate-none`.
- Mantén el contraste de colores `text-muted` / placeholders en ≥ 4.5:1 (por ejemplo `text-zinc-500` sobre `bg-white` suele quedarse justo en el límite; compruébalo en ambos temas).

### Checklist de revisión

- [ ] ¿Pone `focus:outline-none` sin un reemplazo `focus-visible:outline-*` o `focus-visible:ring-*`?
- [ ] ¿Usa `transition-all` en lugar de `transition-colors` / `transition-transform` / `transition-opacity`?
- [ ] ¿Repite decenas de `bg-white dark:bg-zinc-900` olvidando el `dark:` en textos, bordes o hovers internos?
- [ ] ¿Usa `animate-bounce`/`animate-pulse` o desplazamientos sin `motion-reduce:`?
- [ ] ¿Deja botones solo-icono sin `sr-only`/`aria-label` o con áreas táctiles diminutas (`p-1`)?

---

## Utilidades, layout y responsive

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/utilidades-layout-y-responsive/

### Buenas prácticas

- Diseña siempre **mobile-first**: clases base para móvil y añade `sm:`, `md:`, `lg:` solo donde cambia el layout.
- Usa **`@container`** + `@sm:`/`@md:`/`@lg:` en tarjetas y widgets reutilizables que puedan aparecer tanto en un sidebar estrecho como en la zona principal.
- Usa `min-w-0` en hijos `flex-1` con `truncate` o `<pre>`, `shrink-0` en iconos/avatares y `min-h-svh` / `min-h-dvh` en lugar de `h-screen` (`100vh`) para pantallas móviles.
- Usa `size-10` en lugar de `w-10 h-10`, `gap-*` en lugar de `space-x-*`/`space-y-*` (que inyectan márgenes con selectores hermanos), y `overflow-x-clip` en ancestros de elementos `sticky`.
- Reserva los valores arbitrarios (`w-[347px]`, `bg-[#123456]`) para excepciones reales de un solo uso (como el track de un layout `lg:grid-cols-[18rem_minmax(0,1fr)]`); si un valor aparece dos o más veces, conviértelo en token de `@theme`.

### Seguridad y rendimiento

- Evita repetir clases contradictorias en el mismo elemento (`p-4 p-6`, `block flex`): el resultado depende del orden en la hoja generada, no del orden en que las escribiste en `class`.
- No uses `!` (`bg-red-500!` en v4 o `!bg-red-500` en v3) para tapar conflictos de clases entre un componente padre y su hijo: usa `tailwind-merge`.

### Checklist de revisión

- [ ] ¿Usa `h-screen` en layouts principales o modales en lugar de `min-h-svh` / `max-h-dvh`?
- [ ] ¿Combina `flex-1` + `truncate` sin `min-w-0`, o pone un icono sin `shrink-0`?
- [ ] ¿Abusa de valores arbitrarios repetidos (`bg-[#1a1a1a]`, `text-[13px]`, `rounded-[11px]`) en lugar de tokens o escala estándar?
- [ ] ¿Usa `bg-gradient-to-*` o `bg-[var(--x)]` en un proyecto Tailwind v4 donde existen `bg-linear-to-*` y `bg-(--x)`?
- [ ] ¿Usa `overflow-hidden` en un ancestro de un elemento `sticky` en lugar de `overflow-x-clip`?
