# Code Base — Reglas de React

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/react/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/react/

---

## Componentes y JSX

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/componentes-y-jsx/

### Buenas prácticas

- **Un componente, una responsabilidad.** Si necesitas un "y" para describirlo, divídelo.
- **Prefiere composición a configuración.** `children` y props que reciben JSX escalan mejor que diez props booleanas.
- **Tipa las props** extendiendo `React.ComponentProps<'button'>` en wrappers de elementos nativos: heredas `onClick`, `aria-*`, `ref`, etc.
- **Usa `key` con un id estable.** Además de optimizar el diff, controla cuándo se conserva o se reinicia el estado.
- **Declara los componentes en el nivel superior del módulo**, nunca dentro de otro componente.
- **No uses funciones `renderXxx()` anidadas**: extrae un componente (`<Items />`). Tiene su propia identidad, sus hooks y es más fácil de leer.
- **Limita las props**: si un componente recibe muchas, divídelo o usa composición con `children`.
- **Condicionales con booleano explícito**: `count > 0 && ...` o un ternario; nunca un número a la izquierda de `&&`.

### Seguridad y rendimiento

- JSX **escapa** el texto interpolado, lo que previene XSS por defecto. El riesgo vuelve con `dangerouslySetInnerHTML`: sanitiza el HTML (por ejemplo con DOMPurify) o evítalo.
- Los valores de `href` y `src` que vienen de usuarios pueden ser `javascript:`. Valida el esquema (`https:`) antes de renderizarlos.
- Renderizar listas enormes completas es caro: pagina o virtualiza antes de optimizar con `memo`.

### Checklist de revisión

- [ ] ¿Hay componentes declarados dentro de otros componentes?
- [ ] ¿Las listas usan `key={index}` sobre datos que se reordenan, filtran o borran?
- [ ] ¿Algún componente muta props o variables externas durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19 sin necesidad?
- [ ] ¿Hay `dangerouslySetInnerHTML` con contenido no sanitizado?
- [ ] ¿Hay `{count && <X />}` donde `count` puede ser `0`?
- [ ] ¿Hay funciones `renderXxx()` dentro del componente que deberían ser componentes?

---

## Datos y estado del servidor

Referencia: https://codebase.elmerjacobo.dev/react/calidad/datos-y-estado-del-servidor/

### Buenas prácticas

- **Separa estado de servidor y de UI.** Los datos del servidor viven en una caché (TanStack Query, SWR o el framework); el estado de UI, en `useState`.
- **Paraleliza lo independiente** con `Promise.all` y usa `Suspense` para hacer streaming de las partes lentas sin bloquear el resto.
- **Espera tarde:** haz el `await` solo en la rama donde se usa el valor.
- **La `queryKey` lleva todas las variables** que usa `queryFn`, igual que un array de dependencias.
- **Centraliza cada consulta** (`queryOptions` o un hook por consulta) para compartir clave y configuración.
- **Ajusta `staleTime` primero**: controla cuándo un dato se considera viejo. `gcTime` (antes `cacheTime`) solo controla cuánto se conserva la caché inactiva.

### Seguridad y rendimiento

- Los waterfalls en el servidor retrasan el **primer byte**; en el cliente, el **primer contenido útil**. Es lo primero que conviene revisar al medir.
- No pongas datos sensibles en la `queryKey` (aparecen en DevTools y logs).
- Invalida la caché tras una mutación (`invalidateQueries`) o la UI muestra datos viejos.
- Los datos de una caché de cliente son visibles para el usuario: la autorización real se hace en el servidor.

### Checklist de revisión

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor o de una librería de datos?
- [ ] ¿Los datos de una query se copian a `useState`?
- [ ] ¿La `queryKey` incluye todas las variables que usa `queryFn`?
- [ ] ¿Se usa `cacheTime` en TanStack Query v5 (ahora es `gcTime`)?

---

## Formularios y acciones

Referencia: https://codebase.elmerjacobo.dev/react/react-19/formularios-y-acciones/

### Buenas prácticas

- **Valida siempre en el servidor** (Zod) aunque el cliente valide: la validación del navegador es UX, no seguridad.
- **Errores esperados como estado**, errores inesperados como excepción hacia un Error Boundary.
- **Usa HTML nativo primero**: `required`, `type="email"`, `autocomplete`, `<label for>`. Es accesible y funciona antes de que cargue JS.
- **Accesibilidad**: enlaza el error con `aria-describedby`, marca `aria-invalid`, anuncia resultados con `role="status"`/`role="alert"` y mueve el foco al primer campo inválido.
- **No desactives el submit para "forzar" validación**; desactívalo solo mientras `isPending` para evitar envíos dobles.
- **Valida al salir del campo (`blur`) o al enviar**, no en cada tecla.

### Seguridad y rendimiento

- Una Server Function es un **endpoint público**: valida los argumentos, **autoriza al usuario** en cada mutación y limita la tasa de peticiones (honeypot, rate limit, CAPTCHA) en formularios abiertos.
- Limita el tamaño del cuerpo (en Next.js: `experimental.serverActions.bodySizeLimit`) si el formulario es solo texto.
- Nunca confíes en campos ocultos para decisiones de seguridad (precios, ids de usuario): el cliente los controla.
- Escapa el contenido que reenvías por correo o HTML; React escapa JSX, pero no las plantillas de email manuales.
- Con `permalink` en `useActionState` y Server Functions, el formulario funciona **antes de hidratar** (mejora progresiva).

### Checklist de revisión

- [ ] ¿Valida en el servidor con un schema, o solo con `required` del navegador?
- [ ] ¿La Action devuelve los valores enviados para no vaciar el formulario tras un error?
- [ ] ¿Hay `onSubmit` con `preventDefault` y `useState` de loading donde bastaba `action` + `isPending`?
- [ ] ¿La Server Function comprueba autenticación y autorización?
- [ ] ¿Los errores tienen `aria-describedby`/`aria-invalid` y el estado final se anuncia (`role="status"`)?
- [ ] ¿El módulo `'use server'` exporta solo funciones async?

---

## Hooks personalizados y useReducer

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/hooks-personalizados-y-reducer/

### Buenas prácticas

- **Extrae un hook cuando haya lógica con estado repetida**, no por estética. Tres líneas que solo usa un componente no necesitan hook.
- **Nombra por intención**: `useOnlineStatus`, `useDebouncedValue`; evita `useData` o `useStuff`.
- **Un hook, una responsabilidad.** Si devuelve diez cosas, es un componente disfrazado.
- **Usa `useReducer`** cuando varias acciones modifican el mismo estado o la siguiente depende de reglas. Con un valor simple, `useState` basta.
- **Nombra las acciones por lo que pasó** (`added`, `removed`), no por la mutación (`setItems`).

### Seguridad y rendimiento

- Un hook que lee `localStorage`/`sessionStorage` expone esos datos a cualquier script de la página (XSS): no guardes tokens de sesión ahí; usa cookies `HttpOnly`.
- `JSON.parse` sobre datos del almacenamiento puede fallar o devolver una forma inesperada: envuélvelo en `try/catch` y valida con un schema (Zod).
- Si un hook crea suscripciones (listeners, timers), debe limpiarlas en el cleanup del Efecto.

### Checklist de revisión

- [ ] ¿Los hooks se llaman siempre en el mismo orden (sin `if`, bucles ni `return` previos)?
- [ ] ¿El reducer es puro y devuelve estado nuevo sin mutar?
- [ ] ¿Hay `useXxx` que no llaman a ningún hook (debería ser una función normal)?
- [ ] ¿El hook limpia sus suscripciones y no depende de `window` durante el render?
- [ ] ¿Se usa `useReducer` para algo que es un solo valor booleano?

---

## Bundle y carga de código

Referencia: https://codebase.elmerjacobo.dev/react/calidad/bundle-y-carga-de-codigo/

### Buenas prácticas

- **Mide antes de dividir.** Usa el analizador de bundle de tu herramienta para ver qué pesa.
- **Carga a demanda lo pesado y poco usado**: editores, gráficas, mapas, modales complejos, librerías de PDF.
- **Importa directo**, sin pasar por `index.ts` que reexporta todo, sobre todo en librerías grandes de íconos o utilidades.
- **Carga analytics, chat y otros terceros después de hidratar**, no en el camino crítico.
- **No lo dividas todo**: demasiados chunks pequeños añaden peticiones y cascadas. Divide por ruta y por funcionalidad pesada.
- **Define dimensiones y carga diferida en imágenes** (`width`, `height`, `loading="lazy"` fuera del primer viewport) para no empeorar CLS ni LCP.

### Seguridad y rendimiento

- Los scripts de terceros pueden ejecutar código arbitrario con acceso a tu página: cárgalos solo de orígenes de confianza y con `async`/`defer`.
- Un chunk que falla al cargar (red caída, despliegue nuevo) rechaza la promesa de `lazy`: usa un **Error Boundary** para ofrecer reintentar o recargar.
- Un fallback con dimensiones parecidas al contenido evita saltos de layout (CLS).
- No precargues todo "por si acaso": gastas ancho de banda del usuario.

### Checklist de revisión

- [ ] ¿Se importa una librería completa para usar una función?
- [ ] ¿Hay `lazy()` declarado dentro de un componente o sin `<Suspense>`?
- [ ] ¿Los componentes pesados que no se ven al inicio se cargan a demanda?
- [ ] ¿Hay barrel files que reexportan módulos grandes?
- [ ] ¿Los scripts de terceros se cargan fuera del camino crítico?

---

## Estado y renderizado

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/estado-y-renderizado/

### Buenas prácticas

- **Estado mínimo**: guarda solo lo que no puedes calcular. Lo derivable se calcula en el render.
- **Actualizaciones inmutables**: crea objetos y arrays nuevos (`{ ...user, name }`, `items.filter(...)`, `toSorted`).
- **Eleva el estado** al ancestro común más cercano cuando dos componentes lo comparten; no lo dupliques.
- **Una fuente de verdad**: si dos estados se actualizan siempre juntos, probablemente son uno (o usa `useReducer`).
- **Reinicia con `key`** en lugar de sincronizar con un Efecto cuando cambia la identidad de lo que muestras.
- **Evita estados contradictorios**: en vez de `isSending` e `isSent` (que pueden ser `true` a la vez), usa un único `status: 'typing' | 'sending' | 'sent'`.
- **Aplana el estado anidado**: guarda un mapa por id y arrays de ids, así una actualización toca un solo nivel.
- **Inicializa lo costoso de forma perezosa**: `useState(() => parse(raw))` ejecuta la función solo en el primer render.
- **Si inicializas desde una prop a propósito**, nómbrala `initialX` para dejar claro que los cambios posteriores se ignoran.

### Seguridad y rendimiento

- **No guardes secretos ni tokens** en estado de cliente si pueden acabar en logs, DevTools o serialización.
- Estado en un componente alto provoca re-renders de todo el subárbol. Baja el estado al componente que lo usa o pasa `children` desde el padre (los `children` ya creados no se re-renderizan).
- No estimes el rendimiento a ojo: mide con React DevTools Profiler antes de memoizar (ver [Memoización y React Compiler](/react/rendimiento/memoizacion-y-compiler/)).

### Checklist de revisión

- [ ] ¿Hay `push`, `splice`, `sort` o asignaciones directas sobre estado o props?
- [ ] ¿Hay dos `useState` que siempre cambian juntos o uno que se puede calcular del otro?
- [ ] ¿Usa `useEffect` para copiar props a estado? Mejor derivar o usar `key`.
- [ ] ¿Las actualizaciones que dependen del valor anterior usan la forma funcional?
- [ ] ¿Se guardan objetos completos cuando bastaría un id?
- [ ] ¿Hay varios booleanos (`isLoading`, `isError`, `isDone`) que deberían ser un solo `status`?
- [ ] ¿Se llama a una función costosa directamente en `useState(fn())` en vez de `useState(() => fn())`?

---

## Memoización y React Compiler

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/memoizacion-y-compiler/

### Buenas prácticas

- **Mide antes de optimizar** con el Profiler de React DevTools. La mayoría de renders "lentos" no lo son.
- **Mueve el estado hacia abajo** o pasa `children` desde el padre: evita re-renders sin memoizar nada.
- **Con el compilador, no añadas memoización manual en código nuevo.** Mantén la existente: quitarla puede cambiar la salida del compilador.
- **Conserva `useMemo`/`useCallback` solo si necesitas control exacto**, por ejemplo un valor que es dependencia de un Efecto y no debe dispararlo de más.
- **Instala `eslint-plugin-react-hooks`** (preset `recommended-latest`): sus reglas detectan código que el compilador no puede optimizar. En DevTools verás el badge "Memo ✨" en los componentes compilados.

### Seguridad y rendimiento

- La memoización **no es una garantía semántica**: React puede descartar la caché. Nunca pongas lógica de negocio que dependa de que se ejecute (o no) una vez.
- El compilador asume que respetas las **reglas de React** (render puro, sin mutar props ni estado). Si no las respetas, puede producir comportamientos inesperados: arregla el código o aísla el componente con `'use no memo'`.
- Cada `useMemo` tiene coste (comparar dependencias, retener memoria). Úsalo donde ahorre trabajo medible.

### Checklist de revisión

- [ ] ¿Se envuelve todo en `useMemo`/`useCallback` "por si acaso"? Pide la medición que lo justifique.
- [ ] ¿Hay `memo` con props que son objetos o funciones literales (no sirve)?
- [ ] ¿Los arrays de dependencias están completos?
- [ ] ¿El proyecto tiene el compilador activo? Si sí, ¿se añadió memoización innecesaria?
- [ ] ¿Se muta algo durante el render (puede romper el compilador)?

---

## Server Components y Server Functions

Referencia: https://codebase.elmerjacobo.dev/react/react-19/server-components-y-server-functions/

### Buenas prácticas

- **Server Component por defecto**; añade `'use client'` solo donde haya estado, Efectos, eventos o APIs del navegador.
- **Empuja la frontera `'use client'` hacia las hojas** del árbol: menos JavaScript enviado.
- **Pasa Server Components como `children`** para mantener lo estático en el servidor dentro de un layout interactivo.
- **Inicia los datos en el servidor y no los esperes** si no son críticos; pásalos como Promise y léelos con `use` bajo `<Suspense>`.
- **Las Server Functions son para mutaciones**, no para leer datos: los frameworks suelen ejecutarlas una a una y sin caché.
- **Mantén los módulos `'use server'` solo con funciones `async` exportadas**; tipos y constantes, en otro archivo.

### Seguridad y rendimiento

- **Todo argumento de una Server Function lo controla el cliente.** Valida (Zod), escapa y autoriza al usuario **en cada función**; no asumas que "solo mi botón la llama".
- **No devuelvas objetos completos de la base de datos** a un Client Component: solo los campos necesarios. Todo lo que cruza la frontera llega al navegador.
- **Secretos y tokens solo en el servidor**. Usa `import 'server-only'` en módulos que no deben empaquetarse al cliente.
- Variables de entorno con prefijo público (`NEXT_PUBLIC_`) acaban en el bundle del cliente.
- Cuidado con **cascadas** (`await` en serie): lanza las promesas en paralelo con `Promise.all` o pásalas sin esperar.
- Una Server Function `'use server'` solo puede llamarse con argumentos serializables (incluye `FormData`); no puede recibir JSX ni eventos.

### Checklist de revisión

- [ ] ¿`'use client'` está en el archivo más pequeño posible, o en layouts y páginas enteras?
- [ ] ¿Cada Server Function valida entradas, comprueba la sesión y autoriza el recurso?
- [ ] ¿Se pasan clases, funciones o instancias como props de servidor a cliente?
- [ ] ¿Se devuelven filas completas (con campos privados) al cliente?
- [ ] ¿Hay secretos o `process.env` sensibles importados desde un Client Component?
- [ ] ¿Se usa una Server Function para obtener datos en lugar de un Server Component?

---

## Efectos

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/efectos/

### Buenas prácticas

- **Pregúntate primero si necesitas un Efecto.** Transformar datos para renderizar y responder a eventos del usuario **no** son casos de Efecto.
- **Escribe siempre el cleanup** si el setup suscribe, abre una conexión, crea un timer o añade un listener.
- **No omitas dependencias.** Si una dependencia "molesta" porque dispara de más, cambia el diseño (`useEffectEvent`, mover lógica al evento), no apagues el lint.
- **Un Efecto por sincronización.** Dos responsabilidades distintas son dos Efectos.
- **Mutaciones en el manejador del evento**, no en un Efecto que reacciona al estado.

### Seguridad y rendimiento

- Una petición lanzada en un Efecto arranca **tarde** (tras hidratar) y crea cascadas. Para datos de la página, prefiere Server Components, un loader del framework o una librería de datos (TanStack Query).
- `useEffectEvent` solo se llama **desde Efectos** (u otros Effect Events). No lo pases a hijos, no lo llames en render ni en manejadores, y **no** lo pongas en el array de dependencias.
- Nunca uses `useEffectEvent` para esconder dependencias: es una vía para leer valores "no reactivos", no para silenciar el lint.

### Checklist de revisión

- [ ] ¿Hay `useEffect` que solo hace `setState` a partir de otro estado o props?
- [ ] ¿Cada Efecto con suscripción, timer o fetch devuelve su cleanup o `AbortController`?
- [ ] ¿Hay `// eslint-disable react-hooks/exhaustive-deps`? Casi siempre esconde un bug.
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor?
- [ ] ¿Funciona con `<StrictMode>` sin duplicar peticiones ni listeners?

---

## Testing y accesibilidad

Referencia: https://codebase.elmerjacobo.dev/react/calidad/testing-y-accesibilidad/

### Buenas prácticas

- **Prueba comportamiento, no implementación.** No compruebes estado interno ni nombres de funciones.
- **Prioriza tests de integración** (varios componentes juntos con red simulada) y deja los unitarios para utilidades y lógica compleja.
- **Usa `screen`** y consultas por rol y etiqueta; `getByTestId` solo cuando nada más sirve.
- **`findBy*` para lo asíncrono**, no `waitFor` con un `getBy*` dentro.
- **HTML semántico primero**: `<button>`, `<a href>`, `<label>`, `<nav>`, `<dialog>`. Un `<div onClick>` no es enfocable ni anuncia su rol.
- **Genera ids con `useId`** para enlazar `label`, `aria-describedby` y errores. En JSX se escribe `htmlFor`.
- **Añade `eslint-plugin-jsx-a11y`** (y `eslint-plugin-testing-library`): atrapan errores comunes antes de ejecutar nada.

### Seguridad y rendimiento

- Los tests con red real o datos reales pueden filtrar información sensible o ser lentos y frágiles: simula la red.
- Las pruebas automáticas de accesibilidad (axe) detectan solo una parte de los problemas; completa con teclado y lector de pantalla.
- Un `data-testid` llega al HTML de producción: no pongas información sensible en él.
- Mueve el foco de forma deliberada al abrir un diálogo o cambiar de vista, y devuélvelo al cerrar.

### Checklist de revisión

- [ ] ¿Los tests usan `getByRole`/`getByLabelText` en lugar de `container.querySelector` o `getByTestId`?
- [ ] ¿Se usa `userEvent` y `findBy*` para interacciones y esperas?
- [ ] ¿Hay `div`/`span` con `onClick` en lugar de `button` o `a`?
- [ ] ¿Cada input tiene un `<label>` (no solo `placeholder`) y sus errores enlazados con `aria-describedby`?
- [ ] ¿Se mockea `fetch` directamente en lugar de usar MSW o la capa de red?

---

## Transiciones, Suspense y Activity

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/transiciones-suspense-y-activity/

### Buenas prácticas

- **Marca como transición la navegación y los cambios de vista**, no el `setState` de un input de texto (las transiciones **no** pueden controlar inputs).
- **Coloca los límites de Suspense donde quieras ver un estado de carga** (una tarjeta, un panel), no uno por componente.
- **Combina Suspense con Error Boundaries**: una promesa rechazada llega al boundary de errores más cercano.
- **Usa varios Error Boundaries** alrededor de regiones independientes en lugar de uno global: un fallo en una tarjeta no debe tumbar toda la página. Reporta los errores de producción a un servicio de seguimiento.
- **Usa `<Activity>`** para pestañas o paneles cuyo estado interno quieres conservar (formularios a medias, scroll), en lugar de ocultarlos con CSS manual.
- **Respeta `prefers-reduced-motion`** en cualquier animación de `ViewTransition` (ver nota de CSS sobre animaciones).

### Seguridad y rendimiento

- Una `fetch` dentro de un Efecto o manejador **no activa Suspense**. Solo lo hacen `use(promise)`, `lazy`, frameworks con soporte y streaming.
- La promesa que pasas a `use` debe estar **cacheada** (creada fuera del render o por una librería/Server Component); crearla en el render provoca recargas en bucle.
- Un `<Activity>` oculto sigue renderizando (con baja prioridad): no lo uses para montar cientos de paneles.
- Reveal throttling: React revela contenido de Suspense como mucho cada ~300 ms para evitar parpadeos.

### Checklist de revisión

- [ ] ¿Se usa `startTransition` alrededor del `setState` de un input controlado?
- [ ] ¿Hay `setState` tras un `await` dentro de `startTransition` sin su propio `startTransition`?
- [ ] ¿Los límites de Suspense tienen su Error Boundary y un `fallback` con dimensiones similares (evitar CLS)?
- [ ] ¿Se renderiza `<Activity>` con medios o conexiones que siguen activos al ocultarse?
- [ ] ¿La animación de `ViewTransition` respeta `prefers-reduced-motion`?

---

## Refs y contexto

Referencia: https://codebase.elmerjacobo.dev/react/fundamentos/refs-y-contexto/

### Buenas prácticas

- **Usa refs para el DOM y para valores que no se pintan** (ids de timer, instancias de librerías). Si el valor se muestra, es estado.
- **Divide contextos** por frecuencia de cambio (tema vs. usuario vs. estado de UI) para limitar re-renders.
- **Prefiere pasar props o `children`** cuando solo hay 2-3 niveles. Context es para datos realmente transversales.
- **Envuelve el acceso en un hook** (`useTheme`) con validación, en vez de exportar el contexto crudo.
- **Para Next.js**: los proveedores que usan estado son Client Components (`'use client'`); pásales `children` desde el layout del servidor.

### Seguridad y rendimiento

- Cada cambio del `value` re-renderiza a **todos** los consumidores. Contextos con estado de alta frecuencia (posición del mouse, scroll) escalan mal: usa una librería de estado con selectores o `useSyncExternalStore`.
- No guardes datos sensibles en Context pensando que están "protegidos": es memoria del cliente.
- Manipular el DOM con refs (`innerHTML`, `style`) rompe la garantía de React sobre ese nodo. Limítalo a lo que React no gestiona (foco, scroll, medición, librerías externas).

### Checklist de revisión

- [ ] ¿Se lee o escribe `ref.current` durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19?
- [ ] ¿El `value` del Provider es un objeto literal recreado en cada render?
- [ ] ¿Hay un contexto "dios" con estado de todo, en lugar de contextos pequeños?
- [ ] ¿Las refs callback devuelven algo que no es una función de cleanup?
