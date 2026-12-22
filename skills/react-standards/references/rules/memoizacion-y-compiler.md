# Memoización y React Compiler

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/memoizacion-y-compiler/

## Buenas prácticas

- **Mide antes de optimizar** con el Profiler de React DevTools. La mayoría de renders "lentos" no lo son.
- **Mueve el estado hacia abajo** o pasa `children` desde el padre: evita re-renders sin memoizar nada.
- **Con el compilador, no añadas memoización manual en código nuevo.** Mantén la existente: quitarla puede cambiar la salida del compilador.
- **Conserva `useMemo`/`useCallback` solo si necesitas control exacto**, por ejemplo un valor que es dependencia de un Efecto y no debe dispararlo de más.
- **Instala `eslint-plugin-react-hooks`** (preset `recommended-latest`): sus reglas detectan código que el compilador no puede optimizar. En DevTools verás el badge "Memo ✨" en los componentes compilados.

## Seguridad y rendimiento

- La memoización **no es una garantía semántica**: React puede descartar la caché. Nunca pongas lógica de negocio que dependa de que se ejecute (o no) una vez.
- El compilador asume que respetas las **reglas de React** (render puro, sin mutar props ni estado). Si no las respetas, puede producir comportamientos inesperados: arregla el código o aísla el componente con `'use no memo'`.
- Cada `useMemo` tiene coste (comparar dependencias, retener memoria). Úsalo donde ahorre trabajo medible.

## Checklist de revisión

- [ ] ¿Se envuelve todo en `useMemo`/`useCallback` "por si acaso"? Pide la medición que lo justifique.
- [ ] ¿Hay `memo` con props que son objetos o funciones literales (no sirve)?
- [ ] ¿Los arrays de dependencias están completos?
- [ ] ¿El proyecto tiene el compilador activo? Si sí, ¿se añadió memoización innecesaria?
- [ ] ¿Se muta algo durante el render (puede romper el compilador)?
