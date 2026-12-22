# Componentes vs @apply y @utility

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/componentes-y-apply/

## Buenas prácticas

- **Extrae componentes, no clases `@apply`**: un componente encapsula HTML semántico, props, accesibilidad y estilos en un solo archivo; `@apply` solo oculta las utilidades en otra hoja CSS y dificulta borrar estilos muertos.
- Reserva `@layer components` o `@apply` estrictamente para **HTML que no controlas** (prosa generada desde Markdown/CMS, widgets de terceros) o estilos globales mínimos.
- Usa **`@utility`** (Tailwind v4) cuando necesites una utilidad CSS propia que además pueda combinarse con variantes (`md:scrollbar-none`, `hover:card-glow`).
- En frameworks con estilos _scoped_ (Vue `<style scoped>`, Svelte, Astro `<style>`), evita `@apply` si no has importado `@reference` explícitamente: en v4 cada bloque `<style>` se procesa aislado y `@apply` falla o duplica reglas si no se referencia el tema.

## Seguridad y rendimiento

- Cada bloque `@apply` copia las declaraciones CSS dentro del nuevo selector; repetirlo en decenas de clases aumenta el tamaño del CSS final frente a reutilizar las mismas utilidades atómicas en el marcado.
- No uses `@import "tailwindcss";` dentro de múltiples archivos `<style>` de componentes: duplica toda la hoja base y multiplica el tiempo de build.

## Checklist de revisión

- [ ] ¿La IA creó un archivo `components.css` lleno de `.btn`, `.card`, `.modal` usando `@apply` en vez de extraer componentes?
- [ ] ¿Usa `@apply` dentro de `<style>` de Astro/Vue/Svelte en Tailwind v4 sin `@reference` (o duplicando `@import "tailwindcss"`)?
- [ ] ¿Repite las mismas 15 clases en 6 sitios distintos del mismo archivo sin extraer un componente?
- [ ] ¿Escribe CSS manual para una utilidad reutilizable donde `@utility` en v4 daría soporte automático a variantes (`hover:`, `md:`)?
