# Box model y unidades modernas

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/box-model-y-unidades/

## Buenas prácticas

- Aplica `box-sizing: border-box` globalmente en tu capa base (`*, *::before, *::after`).
- Usa `rem` para tipografía y espaciados; reserva `px` para bordes (`1px`), radios muy pequeños o sombras.
- Usa `100svh` o `100dvh` en lugar de `100vh` para layouts de pantalla completa y modales en móvil.
- Prefiere `gap` en Flexbox/Grid sobre márgenes entre hermanos para evitar el **colapso de márgenes** y reglas `:last-child`.
- Usa propiedades lógicas (`margin-inline`, `padding-block`, `inset-inline-start`) cuando el componente pueda convivir con distintos modos de escritura o para expresar eje horizontal/vertical de forma concisa.

## Seguridad y rendimiento

- `100dvh` recalcula el layout al mostrarse u ocultarse la barra de direcciones al hacer scroll; para secciones grandes de fondo o héroes estáticos prefiere `100svh` para evitar saltos visuales (CLS) y repintados innecesarios.
- Usa `min-height` / `min-block-size` en lugar de `height` fijo en contenedores con texto: si el usuario aumenta el tamaño de fuente al 200 %, el texto no se desborda ni se corta.

## Checklist de revisión

- [ ] ¿Usa `height: 100vh` en lugar de `min-height: 100svh` o `100dvh`?
- [ ] ¿Define tamaños de fuente o breakpoints críticos en `px` rígidos en lugar de `rem`?
- [ ] ¿Fija `width: 500px` o `height: 300px` rígidos en contenedores con texto dinámico que pueden desbordarse?
- [ ] ¿Reparte `margin-bottom` y `:last-child { margin-bottom: 0 }` donde bastaría `gap`?
