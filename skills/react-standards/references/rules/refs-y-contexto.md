# Refs y contexto

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/refs-y-contexto/

## Buenas prácticas

- **Usa refs para el DOM y para valores que no se pintan** (ids de timer, instancias de librerías). Si el valor se muestra, es estado.
- **Divide contextos** por frecuencia de cambio (tema vs. usuario vs. estado de UI) para limitar re-renders.
- **Prefiere pasar props o `children`** cuando solo hay 2-3 niveles. Context es para datos realmente transversales.
- **Envuelve el acceso en un hook** (`useTheme`) con validación, en vez de exportar el contexto crudo.
- **Para Next.js**: los proveedores que usan estado son Client Components (`'use client'`); pásales `children` desde el layout del servidor.

## Seguridad y rendimiento

- Cada cambio del `value` re-renderiza a **todos** los consumidores. Contextos con estado de alta frecuencia (posición del mouse, scroll) escalan mal: usa una librería de estado con selectores o `useSyncExternalStore`.
- No guardes datos sensibles en Context pensando que están "protegidos": es memoria del cliente.
- Manipular el DOM con refs (`innerHTML`, `style`) rompe la garantía de React sobre ese nodo. Limítalo a lo que React no gestiona (foco, scroll, medición, librerías externas).

## Checklist de revisión

- [ ] ¿Se lee o escribe `ref.current` durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19?
- [ ] ¿El `value` del Provider es un objeto literal recreado en cada render?
- [ ] ¿Hay un contexto "dios" con estado de todo, en lugar de contextos pequeños?
- [ ] ¿Las refs callback devuelven algo que no es una función de cleanup?
