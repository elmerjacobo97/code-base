# Estado y renderizado

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/estado-y-renderizado/

## Buenas prácticas

- **Estado mínimo**: guarda solo lo que no puedes calcular. Lo derivable se calcula en el render.
- **Actualizaciones inmutables**: crea objetos y arrays nuevos (`{ ...user, name }`, `items.filter(...)`, `toSorted`).
- **Eleva el estado** al ancestro común más cercano cuando dos componentes lo comparten; no lo dupliques.
- **Una fuente de verdad**: si dos estados se actualizan siempre juntos, probablemente son uno (o usa `useReducer`).
- **Reinicia con `key`** en lugar de sincronizar con un Efecto cuando cambia la identidad de lo que muestras.
- **Evita estados contradictorios**: en vez de `isSending` e `isSent` (que pueden ser `true` a la vez), usa un único `status: 'typing' | 'sending' | 'sent'`.
- **Aplana el estado anidado**: guarda un mapa por id y arrays de ids, así una actualización toca un solo nivel.
- **Inicializa lo costoso de forma perezosa**: `useState(() => parse(raw))` ejecuta la función solo en el primer render.
- **Si inicializas desde una prop a propósito**, nómbrala `initialX` para dejar claro que los cambios posteriores se ignoran.

## Seguridad y rendimiento

- **No guardes secretos ni tokens** en estado de cliente si pueden acabar en logs, DevTools o serialización.
- Estado en un componente alto provoca re-renders de todo el subárbol. Baja el estado al componente que lo usa o pasa `children` desde el padre (los `children` ya creados no se re-renderizan).
- No estimes el rendimiento a ojo: mide con React DevTools Profiler antes de memoizar (ver [Memoización y React Compiler](/react/rendimiento/memoizacion-y-compiler/)).

## Checklist de revisión

- [ ] ¿Hay `push`, `splice`, `sort` o asignaciones directas sobre estado o props?
- [ ] ¿Hay dos `useState` que siempre cambian juntos o uno que se puede calcular del otro?
- [ ] ¿Usa `useEffect` para copiar props a estado? Mejor derivar o usar `key`.
- [ ] ¿Las actualizaciones que dependen del valor anterior usan la forma funcional?
- [ ] ¿Se guardan objetos completos cuando bastaría un id?
- [ ] ¿Hay varios booleanos (`isLoading`, `isError`, `isDone`) que deberían ser un solo `status`?
- [ ] ¿Se llama a una función costosa directamente en `useState(fn())` en vez de `useState(() => fn())`?
