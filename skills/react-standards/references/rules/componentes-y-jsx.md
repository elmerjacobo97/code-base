# Componentes y JSX

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/componentes-y-jsx/

## Buenas prácticas

- **Un componente, una responsabilidad.** Si necesitas un "y" para describirlo, divídelo.
- **Prefiere composición a configuración.** `children` y props que reciben JSX escalan mejor que diez props booleanas.
- **Tipa las props** extendiendo `React.ComponentProps<'button'>` en wrappers de elementos nativos: heredas `onClick`, `aria-*`, `ref`, etc.
- **Usa `key` con un id estable.** Además de optimizar el diff, controla cuándo se conserva o se reinicia el estado.
- **Declara los componentes en el nivel superior del módulo**, nunca dentro de otro componente.
- **No uses funciones `renderXxx()` anidadas**: extrae un componente (`<Items />`). Tiene su propia identidad, sus hooks y es más fácil de leer.
- **Limita las props**: si un componente recibe muchas, divídelo o usa composición con `children`.
- **Condicionales con booleano explícito**: `count > 0 && ...` o un ternario; nunca un número a la izquierda de `&&`.

## Seguridad y rendimiento

- JSX **escapa** el texto interpolado, lo que previene XSS por defecto. El riesgo vuelve con `dangerouslySetInnerHTML`: sanitiza el HTML (por ejemplo con DOMPurify) o evítalo.
- Los valores de `href` y `src` que vienen de usuarios pueden ser `javascript:`. Valida el esquema antes de renderizarlos: permite solo `http:` y `https:` (y `mailto:` o `tel:` si los necesitas).
- Renderizar listas enormes completas es caro: pagina o virtualiza antes de optimizar con `memo`.

## Checklist de revisión

- [ ] ¿Hay componentes declarados dentro de otros componentes?
- [ ] ¿Las listas usan `key={index}` sobre datos que se reordenan, filtran o borran?
- [ ] ¿Algún componente muta props o variables externas durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19 sin necesidad?
- [ ] ¿Hay `dangerouslySetInnerHTML` con contenido no sanitizado?
- [ ] ¿Hay `{count && <X />}` donde `count` puede ser `0`?
- [ ] ¿Hay funciones `renderXxx()` dentro del componente que deberían ser componentes?
