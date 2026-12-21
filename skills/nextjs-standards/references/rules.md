# Code Base — Reglas de Next.js

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/nextjs/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/nextjs/

---

## Cache Components y use cache

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/cache-components/

### Buenas prácticas

- **Pon `cacheLife` en cada `use cache`**: la vida útil queda visible en el sitio de uso en lugar de depender del perfil `default`.
- **Cachea lo que no depende de la petición** y puedes servir algo desactualizado un rato; lo personal, por petición dentro de `<Suspense>`.
- **Lee `cookies()`, `headers()` y `searchParams` fuera del ámbito cacheado** y pasa el valor como argumento: pasa a formar parte de la clave.
- **Empuja los accesos dinámicos hacia abajo en el árbol** para que más página entre en el static shell (ver [Static shell y navegación instantánea](/nextjs/cache/static-shell-y-navegacion-instantanea/)).
- **Combina `cacheTag` con un `cacheLife` largo (`max`)** para contenido de un CMS y revalida por etiqueta cuando cambie.
- **Devuelve un valor serializable para los fallos esperados** (`{ ok: false, code: 'NOT_FOUND' }`): un error lanzado dentro de una función cacheada pierde su clase y propiedades personalizadas.
- **Argumentos y retorno deben ser serializables**: nada de instancias de clase, funciones sueltas ni `URL`. `children` y Server Actions se pueden pasar sin leerlos.
- **Para un valor distinto por petición** (`Math.random()`, `Date.now()`, `crypto.randomUUID()`) llama a `await io()` antes y envuelve en `<Suspense>`; o cachea el valor si todos deben ver el mismo.

### Seguridad y rendimiento

- **No cachees datos por usuario en el servidor sin que la identidad forme parte de la clave.** Si lees la sesión, pasa el `userId` como argumento; para caché solo en el navegador existe `use cache: private`.
- **`use cache` en memoria no persiste entre peticiones en serverless**: cada instancia es efímera y un deploy nuevo la vacía. Para un caché compartido y duradero existe `use cache: remote`, a cambio de una ida y vuelta de red que solo compensa con una tasa de aciertos alta.
- **Cada deploy invalida** las entradas cuyo código cambió: la clave incluye un hash de la implementación.
- **Con Draft Mode activo**, las funciones cacheadas se ejecutan en cada petición sin guardar el resultado.
- `generateStaticParams` debe devolver **al menos un parámetro** con Cache Components, y `dynamicParams` no está soportado.
- Para depurar: `NEXT_PRIVATE_DEBUG_CACHE=1` muestra el comportamiento de caché en desarrollo y producción.

### Checklist de revisión

- [ ] ¿Cada `use cache` tiene `cacheLife` explícito?
- [ ] ¿Se lee `cookies()`, `headers()` o `searchParams` dentro de un ámbito cacheado?
- [ ] ¿Hay datos por petición sin `<Suspense>` o cacheados sin que la identidad esté en la clave?
- [ ] ¿Se usan `dynamic`, `revalidate` o `fetchCache` con Cache Components activado?
- [ ] ¿Se pasan instancias de clase o funciones como argumentos de una función cacheada?
- [ ] ¿Hay `Math.random()` o `Date.now()` sin `io()` ni `use cache`?

---

## Metadata, SEO y Open Graph

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/metadata-y-seo/

### Buenas prácticas

- **Define `metadataBase`** en el layout raíz para que las URLs relativas de canonical y Open Graph se resuelvan bien.
- **Usa `title.template`** para un patrón común y deja que cada página aporte solo su título.
- **Memoiza la consulta** compartida entre `generateMetadata` y la página con `React.cache` (o `use cache`) para no repetirla.
- **Prefiere los archivos especiales** (`opengraph-image`, `icon`, `sitemap`, `robots`) a mantener URLs de imágenes a mano.
- **Escribe un título y una descripción únicos por página** y un `canonical` en las que tienen variantes de URL.
- **Valida el JSON-LD** con la prueba de resultados enriquecidos de Google o el validador de schema.org.
- **Con Cache Components**, cachea con `use cache` los datos externos de `generateMetadata`; si los metadatos necesitan datos de petición, la página debe marcarse como dinámica en lugar de envolver la función en `<Suspense>`.

### Seguridad y rendimiento

- **El JSON-LD y cualquier HTML inyectado con `dangerouslySetInnerHTML` es superficie de XSS**: escapa o sanea el contenido que venga de usuarios o de un CMS.
- **`generateMetadata` con consultas lentas** retrasa los metadatos que ven los bots (que esperan al final); cachea o memoiza.
- **Imágenes OG generadas en cada petición** consumen CPU: cachéalas o hazlas estáticas si el contenido no cambia.
- **No filtres datos privados** en metadatos: son públicos y los indexan los buscadores.

### Checklist de revisión

- [ ] ¿El layout raíz define `metadataBase` y una plantilla de título?
- [ ] ¿Cada página dinámica tiene `generateMetadata` con título y descripción propios?
- [ ] ¿La consulta de `generateMetadata` se repite en la página sin `React.cache`?
- [ ] ¿El JSON-LD escapa `<`?
- [ ] ¿Se accede a `params` o `id` de forma síncrona en imágenes, iconos o sitemaps?
- [ ] ¿Se escriben etiquetas `<meta>` a mano en lugar de usar la Metadata API?

---

## Rutas, layouts y navegación

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/rutas-layouts-y-navegacion/

### Buenas prácticas

- **Usa `<Link>` para navegar** entre páginas: da prefetch, transición sin recarga y enlaces reales (clic derecho, rastreo, teclado). `useRouter` queda para navegación programática dentro de manejadores de eventos.
- **`await params` y `await searchParams`** y tipa con `PageProps`/`LayoutProps` en lugar de escribir los tipos a mano.
- **Pon `lang` en `<html>` del layout raíz**: lo exige la accesibilidad y el SEO.
- **Organiza sin tocar la URL** con `(grupos)` y `_carpetas`, y coloca junto a la ruta lo que solo ella usa.
- **Declara `generateStaticParams`** en rutas dinámicas con contenido conocido para prerenderizarlas, y un `loading.tsx` o `<Suspense>` en las que no.
- **Crea `default.tsx` en cada slot paralelo**; sin él, el build de Next.js 16 falla.
- **Desactiva el prefetch (`prefetch={false}`) solo con motivo**, por ejemplo en listas enormes de enlaces.

### Seguridad y rendimiento

- **Las carpetas `[param]` son entrada del usuario**: valida `params` y `searchParams` antes de usarlos en consultas o rutas de archivos.
- **Un layout no protege las páginas hijas**: no se vuelve a renderizar al navegar entre ellas, y el router renderiza cada segmento por separado. Haz la comprobación de acceso donde se leen los datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Un layout que lee datos no cacheados o APIs de petición **bloquea la navegación** y no cae al `loading.tsx` de su mismo segmento. Mueve ese acceso a un `<Suspense>` más abajo.

### Checklist de revisión

- [ ] ¿Se usa `<a href>` en lugar de `<Link>` para rutas internas?
- [ ] ¿`params` y `searchParams` se esperan con `await`, o se accede a ellos de forma síncrona?
- [ ] ¿Hay `redirect()` o `notFound()` dentro de un `try/catch`?
- [ ] ¿La autorización se hace en un layout en lugar de junto a los datos?
- [ ] ¿Los slots paralelos tienen `default.tsx`?
- [ ] ¿El layout raíz declara `lang` en `<html>`?

---

## Server Actions y formularios

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/server-actions-y-formularios/

### Buenas prácticas

- **Usa acciones para mutar, no para leer**: las lecturas van en Server Components (se despachan de una en una y sin caché).
- **Valida, autentica y autoriza dentro de cada acción**, aunque el formulario solo se renderice en una página protegida (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- **Modela los errores esperados como valor** (`{ fieldErrors }`, `{ message }`) y lanza solo ante fallos inesperados, que irán al `error.tsx` más cercano.
- **Devuelve solo lo que la UI pinta** (`{ success: true }`), nunca el registro de la base de datos.
- **Elige la revalidación según la necesidad**: `updateTag` si el usuario debe ver su cambio ya, `revalidatePath` para una ruta concreta, `refresh` si el dato vive fuera del caché (ver [Revalidación y etiquetas](/nextjs/cache/revalidacion-y-tags/)).
- **Muestra el estado de envío** con `pending` de `useActionState` o `useFormStatus` en un componente hijo del formulario, y deja el HTML nativo (`required`, `type`, `autocomplete`, `<label>`).
- **Mantén la acción delgada** y delega la lógica y la autorización en una capa de datos `server-only`.
- **Ofrece un camino de reintento** ante "Failed to find Server Action": un cliente con la versión anterior puede invocar un ID que ya no existe tras un deploy.

### Seguridad y rendimiento

- **Una Server Action es un endpoint POST público**: cualquiera que pueda enviar la misma petición puede invocarla. El renderizado condicional del formulario **no** es una barrera de seguridad.
- **Protecciones del framework**: comprueba que `Origin` coincide con `Host` (o `X-Forwarded-Host`) y limita el cuerpo a 1 MB. Con proxies o CDN distintos del dominio público, configura `experimental.serverActions.allowedOrigins`; para cuerpos mayores, `bodySizeLimit`.
- **IDs cifrados y código muerto eliminado**: las referencias a acciones se cifran en el build y las acciones sin uso se quitan del bundle del cliente. Los IDs rotan como máximo cada 14 días.
- Las variables que una acción **inline captura de su ámbito** (closure) se cifran antes de ir al cliente. Con varias instancias autoalojadas fija `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` con la misma clave en todas. No cuentes con el cifrado para proteger secretos.
- **Limita la frecuencia** en acciones costosas (envío de emails, escrituras) para evitar abuso.

### Checklist de revisión

- [ ] ¿Cada acción comprueba sesión y propiedad del recurso, o solo confía en el id recibido?
- [ ] ¿Las entradas se validan con un esquema en la acción?
- [ ] ¿Los errores esperados se devuelven como valor y no se lanzan?
- [ ] ¿La acción devuelve un registro completo en lugar de lo que la UI necesita?
- [ ] ¿La revalidación va antes de `redirect` y usa `updateTag` o `revalidatePath` según el caso?
- [ ] ¿Se llama a la acción con `Promise.all` o dentro de `useEffect` sin `startTransition`?

---

## Imágenes, fuentes y scripts

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/imagenes-fuentes-y-scripts/

### Buenas prácticas

- **Escribe siempre `alt`** (obligatorio). Para imágenes decorativas, `alt=""`.
- **Marca con `preload` solo la imagen LCP** de cada página, no varias: precargar de más compite por ancho de banda.
- **Con `fill`, define `sizes`** para que el navegador elija el tamaño correcto del `srcset`; el padre debe tener `position` distinto de `static`.
- **Declara `remotePatterns` lo más específicos posible** (protocolo, host, ruta): un patrón amplio permite usar tu optimizador para servir imágenes ajenas.
- **Usa fuentes variables** y aplícalas en el layout raíz; evita enlazar Google Fonts a mano.
- **Carga scripts de terceros con `next/script`** y la estrategia menos agresiva que sirva; para analítica y mapas, `@next/third-parties` ya los optimiza.
- **Marca `unoptimized`** solo en imágenes que no se benefician (SVG, GIF animados, archivos muy pequeños).
- **Carga bajo demanda** lo pesado y raro con `next/dynamic`; `ssr: false` solo en Client Components.

### Seguridad y rendimiento

Valores por defecto que **cambiaron en Next.js 16** y pueden romper un proyecto que actualiza:

- `images.minimumCacheTTL` pasa de 60 s a **4 horas**.
- `images.qualities` pasa a **`[75]`**: una `quality` distinta se ajusta al valor más cercano, y las peticiones directas a `/_next/image` con otra `q` dan `400`.
- `imageSizes` ya **no incluye 16**.
- Las imágenes locales **con query string** exigen `images.localPatterns.search`.
- `images.maximumRedirects` pasa de ilimitado a **3**.
- `images.dangerouslyAllowLocalIP` es `false` por defecto (riesgo de SSRF): actívalo solo en redes privadas.
- `images.domains` y `next/legacy/image` están **obsoletos**.

Y además: **las imágenes LCP sin `preload`** retrasan el LCP; **las imágenes sin dimensiones** causan CLS; un script sin estrategia adecuada bloquea el hilo principal.

### Checklist de revisión

- [ ] ¿Se usa `<img>` o `priority` (obsoleto) en lugar de `next/image` con `preload`?
- [ ] ¿Las imágenes remotas tienen `remotePatterns` específicos, o se usa `domains`?
- [ ] ¿Las imágenes con `fill` declaran `sizes`?
- [ ] ¿Hay varias imágenes con `preload` en la misma página?
- [ ] ¿Las fuentes se cargan con `next/font` o con un `<link>` a Google Fonts?
- [ ] ¿Los scripts de terceros se cargan con `next/script` y una estrategia apropiada?

---

## Revalidación y etiquetas de caché

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/revalidacion-y-tags/

### Buenas prácticas

- **Prefiere etiquetas a rutas**: `revalidateTag`/`updateTag` apuntan a los datos exactos; `revalidatePath` puede invalidar de más.
- **Usa `updateTag` en formularios y ajustes** donde el usuario espera ver su cambio al instante; `revalidateTag(tag, 'max')` para contenido que tolera un pequeño retraso (blog, catálogo).
- **Nombra las etiquetas con un patrón estable** (`posts`, `post-${id}`): son sensibles a mayúsculas y admiten hasta 256 caracteres. Una misma etiqueta en varias funciones las revalida a la vez.
- **Combina `cacheLife('max')` con una etiqueta** para contenido de CMS, y deja que el webhook dispare la revalidación en lugar de refrescar por reloj.
- **Revalida antes de `redirect`**: `redirect` lanza una excepción y el código posterior no se ejecuta.
- **Protege los endpoints de revalidación** con un secreto comparado en tiempo constante o con la firma del proveedor.

### Seguridad y rendimiento

- **Un endpoint de revalidación sin autenticar permite a cualquiera vaciar tu caché**: exige un secreto.
- **Invalidar una ruta entera con `revalidatePath` en un sitio grande** regenera mucho más de lo necesario.
- **Con varias instancias** (autoalojado), la invalidación por etiqueta necesita un _cache handler_ compartido; en serverless, el caché en memoria no persiste entre peticiones.
- Una acción que no llama a ninguna de estas APIs devuelve solo su valor: **la ruta actual no se re-renderiza**.

### Checklist de revisión

- [ ] ¿`revalidateTag` lleva el segundo argumento (`'max'`)?
- [ ] ¿Se usa `updateTag` fuera de una Server Action?
- [ ] ¿La revalidación va antes de `redirect`?
- [ ] ¿Cada función cacheada de la que depende una mutación tiene su `cacheTag`?
- [ ] ¿El webhook de revalidación valida un secreto o una firma?
- [ ] ¿Se usa `revalidatePath('/')` o rutas amplias donde bastaba una etiqueta?

---

## Route Handlers, Proxy y tareas en segundo plano

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/route-handlers-y-proxy/

### Buenas prácticas

- **Server Action para las mutaciones de tu propia UI; Route Handler** para webhooks, clientes externos, endpoints públicos o respuestas en streaming.
- **No llames a tus Route Handlers desde Server Components**: añade una petición de servidor sin necesidad; llama a la función de datos.
- **Valida y autentica en cada handler**: son endpoints públicos y la documentación los marca para auditar con especial cuidado.
- **Usa `redirects` de `next.config.ts` primero** para redirecciones simples; Proxy cuando necesites datos de la petición o lógica compleja.
- **Mantén Proxy ligero**: nada de consultas lentas. Sirve para cabeceras, reescrituras, redirecciones y comprobaciones **optimistas** (por ejemplo, ¿hay cookie de sesión?).
- **Divide la lógica de Proxy en módulos** y impórtalos desde el único `proxy.ts`.
- **Usa `after()` para trabajo que puede fallar** (logs, analítica). Para trabajo que **debe completarse** (emails, pagos) usa una cola o un job duradero: `after` no reintenta y se detiene si el servidor termina.
- **Prefiere el nombre `proxy`** (export con nombre) aunque uses export por defecto; el codemod `middleware-to-proxy` renombra archivo y función.

### Seguridad y rendimiento

- **Todo Route Handler es una puerta de entrada**: valida entradas, autentica, limita la frecuencia y no devuelve registros enteros.
- **Proxy no es una solución completa de sesión ni de autorización**: no sustituye las comprobaciones junto a los datos. La excepción son las rutas **estáticas**: se generan en el build, sin sesión, así que una comprobación en la DAL no corre en cada petición y la documentación recomienda protegerlas con Proxy.
- **Un CSP con nonce exige renderizado dinámico**: Proxy lo genera por petición, y una página estática no puede llevarlo. Es un coste de rendimiento a sopesar.
- **Los webhooks necesitan idempotencia**: el proveedor reintenta, así que procesa cada evento una sola vez (por ejemplo, guardando su id).
- `after` corre en el mismo proceso y respeta `maxDuration`: no es una cola.

### Checklist de revisión

- [ ] ¿Se usa un Route Handler para algo que una Server Action resolvía mejor, o al revés?
- [ ] ¿Los handlers validan entrada y autentican, o confían en quien llama?
- [ ] ¿El webhook verifica la firma sobre el cuerpo crudo antes de procesar?
- [ ] ¿Hay `middleware.ts` o `export function middleware` en un proyecto Next.js 16?
- [ ] ¿Proxy hace consultas lentas o actúa como única autorización?
- [ ] ¿Se usa `after()` para trabajo crítico que no debe perderse?

---

## Server y Client Components en Next.js

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/server-y-client-components/

### Buenas prácticas

- **Server Component por defecto** y `'use client'` en el archivo más pequeño posible; no en layouts ni páginas enteras.
- **Pasa solo los campos que el cliente usa** (`post.likes`, no `post`): las props viajan en el RSC Payload y se ven en el navegador.
- **Renderiza los providers lo más abajo posible** y envolviendo `{children}`, no `<html>`: así Next.js puede optimizar las partes estáticas.
- **Marca los módulos del servidor con `import 'server-only'`** (y los del navegador con `client-only`): convierte un import equivocado en un error de build.
- **Envuelve librerías de terceros** que usan APIs de cliente sin `'use client'` en un archivo propio.
- **Para cargar un componente solo en el navegador** usa `next/dynamic` con `ssr: false` **dentro de un Client Component**; en un Server Component da error.

### Seguridad y rendimiento

- **Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador.** Next.js las **sustituye en el build** por su valor: cambiarlas después del build no surte efecto. Las demás se reemplazan por una cadena vacía en el cliente, así que un secreto filtrado "falla en silencio" en lugar de romper: no dependas de eso.
- Los Client Components **también se ejecutan en el servidor** (prerender), pero deben seguir las mismas suposiciones de seguridad que el código del navegador: nada privilegiado.
- **Funciones y clases** no pueden cruzar la frontera; las Server Functions sí.
- Cada `'use client'` innecesario **aumenta el JavaScript** que se descarga y se hidrata.

### Checklist de revisión

- [ ] ¿`'use client'` está en un layout o página entera?
- [ ] ¿Se pasa al cliente un registro completo en lugar de los campos que usa?
- [ ] ¿Hay módulos con secretos o acceso a base de datos sin `import 'server-only'`?
- [ ] ¿El provider envuelve `<html>` en lugar de `{children}`?
- [ ] ¿Se usa `ssr: false` en un Server Component?
- [ ] ¿Hay variables `NEXT_PUBLIC_` con valores que no deberían ser públicos?

---

## Datos y streaming

Referencia: https://codebase.elmerjacobo.dev/nextjs/fundamentos/datos-y-streaming/

### Buenas prácticas

- **Pide los datos donde se usan** y deja que la memoización evite duplicados.
- **Lanza en paralelo lo independiente** con `Promise.all`; usa `Promise.allSettled` si un fallo no debe tumbar al resto.
- **Pon el `<Suspense>` lo más cerca posible del dato lento**; `loading.tsx` cubre la página entera y es el recurso grueso.
- **Diseña fallbacks con sentido**: esqueletos o una parte útil de la pantalla futura (título, portada), no solo un spinner.
- **Para datos en Client Components**, pasa una Promise desde el servidor y léela con `use`, o usa SWR o TanStack Query si necesitas caché en el cliente (ver [Datos y estado del servidor](/react/calidad/datos-y-estado-del-servidor/)).
- **No llames a tus propios Route Handlers desde un Server Component**: añade una petición de servidor innecesaria; llama directamente a la función de datos.

### Seguridad y rendimiento

- **Consultar la base de datos desde un Server Component no te exime de autorizar**: comprueba sesión y permisos en la función de acceso a datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Una **cascada** de `await` en serie suma las latencias; mídela en lugar de suponerla.
- `React.cache` **no persiste entre peticiones**: no sustituye al caché de datos.
- Un `await` de datos lentos en el layout retrasa el primer chunk de todo el segmento.

### Checklist de revisión

- [ ] ¿Hay `await` consecutivos de peticiones independientes?
- [ ] ¿Un layout espera datos lentos o por petición sin `<Suspense>`?
- [ ] ¿Se llama a un Route Handler propio desde un Server Component?
- [ ] ¿Las consultas con ORM repetidas en página y metadata usan `React.cache`?
- [ ] ¿Los fallbacks son útiles o hay `loading.tsx` genérico en todo?
- [ ] ¿Se usa `useEffect` + `fetch` donde bastaba un Server Component?

---

## Errores, testing y despliegue

Referencia: https://codebase.elmerjacobo.dev/nextjs/produccion/errores-testing-y-despliegue/

### Buenas prácticas

- **Pon varios `error.tsx`** en segmentos independientes: un fallo en el panel no tumba la navegación.
- **Añade `global-error.tsx` y `not-found.tsx`** en producción, con UI accesible (`role="alert"`, botón de reintento).
- **Reporta los errores** a un servicio de seguimiento desde `error.tsx`.
- **Prefiere pruebas E2E** (Playwright, Cypress) para Server Components `async`: algunas herramientas de pruebas unitarias aún no los soportan por completo. Reserva Vitest o Jest para utilidades y componentes síncronos.
- **Ejecuta lint y tipos en CI por separado**: `next build` ya no lintea.
- **Analiza el bundle** con `next analyze` (Turbopack) o `@next/bundle-analyzer` (webpack) antes de añadir dependencias pesadas.
- **Mide con Lighthouse en incógnito** y con datos reales (`useReportWebVitals`), no solo con pruebas sintéticas.
- **Añade `instrumentation.ts`** y OpenTelemetry para observar el servidor.
- **Despliega con rolling updates** si hay usuarios en medio de una mutación (ver [Server Actions](/nextjs/servidor/server-actions-y-formularios/)).

### Seguridad y rendimiento

- **Requisitos de Next.js 16**: Node.js 20.9 o superior, TypeScript 5.1 o superior y navegadores modernos (Chrome, Edge y Firefox 111+, Safari 16.4+).
- **Turbopack es el bundler por defecto** en `next dev` y `next build`. Una config de `webpack` personalizada hace fallar el build: migra o usa `--webpack`.
- **Autoalojamiento con varias instancias**: comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` y usa un _cache handler_ compartido si necesitas caché e invalidación coordinadas.
- **Exportación estática** no admite `use cache`: requiere un servidor Node.js, un contenedor Docker o un adaptador de plataforma.
- **No muestres el mensaje original del error en producción**: Next.js lo sustituye por uno genérico con un `digest` para correlacionarlo con los logs del servidor.
- **Las variables `NEXT_PUBLIC_` se fijan en el build**: construir una vez y promocionar entre entornos no cambia su valor.

### Checklist de revisión

- [ ] ¿Hay `error.tsx`, `global-error.tsx` y `not-found.tsx`, y reportan el error?
- [ ] ¿Se lanzan errores para validaciones esperadas en lugar de devolverlos?
- [ ] ¿Se confía en un error boundary para errores en manejadores de eventos?
- [ ] ¿Se prueban Server Components `async` con pruebas unitarias que no los soportan?
- [ ] ¿El proyecto ejecuta lint y tipos en CI, o confía en `next build`?
- [ ] ¿Hay `next lint`, `--turbopack` en los scripts o una config de webpack sin necesidad?

---

## Seguridad y autenticación

Referencia: https://codebase.elmerjacobo.dev/nextjs/servidor/seguridad-y-autenticacion/

### Buenas prácticas

- **Comprueba la identidad y los permisos cerca de los datos** (en la DAL), no solo en un layout o en Proxy: los layouts no se re-renderizan en cada navegación y el router renderiza cada segmento por separado. Un `return null` en el layout no impide acceder a las rutas hijas ni a las acciones.
- **Comprueba autorización, no solo autenticación**: ¿este usuario puede actuar sobre **este** recurso? Es lo que evita las vulnerabilidades IDOR.
- **Valida toda entrada**: `FormData`, `params`, `searchParams`, cabeceras. Un esquema comprueba la **forma**, no la **propiedad** del recurso.
- **Devuelve DTOs mínimos**: solo los campos que el cliente usa, con las reglas de privacidad aplicadas en la DAL.
- **Marca la DAL con `import 'server-only'`** y deja que solo ella lea `process.env` y la base de datos.
- **Sesiones en cookies `HttpOnly`, `Secure` y `SameSite`**, creadas en el servidor y con el mínimo de datos (id y rol; nada de email ni datos sensibles). Considera una librería de sesiones (iron-session, Jose) o de autenticación antes de implementarlo a mano.
- **Si usas Cache Components**, la lectura de sesión es de petición: va tras `<Suspense>`, y la identidad debe formar parte de la clave de cualquier caché por usuario.
- **Aplica límites de frecuencia** a operaciones costosas o abusables (login, envío de emails).
- **Audita lo que más poder tiene**: `proxy.ts` y `route.ts`.

### Seguridad y rendimiento

- **Variables de entorno**: los `.env*` deben ir en `.gitignore`. Solo las `NEXT_PUBLIC_` llegan al navegador y se **inlinean en el build**. Deja que solo la DAL lea secretos.
- **CSRF**: las acciones solo aceptan POST y Next.js compara `Origin` con `Host`; con proxies o CDN, añade los orígenes fiables a `experimental.serverActions.allowedOrigins`.
- **Cifrado de closures**: las variables capturadas por una acción inline se cifran; con varias instancias autoalojadas, comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (base64 de 16, 24 o 32 bytes; por ejemplo `openssl rand -base64 32`). No conviertas el cifrado en tu única defensa.
- **Taint** (`experimental.taint`): capa extra que impide pasar objetos o valores marcados al cliente; no sustituye a filtrar en la DAL.
- **Content Security Policy con nonce**: lo genera Proxy por petición y exige **renderizado dinámico**; las páginas estáticas no pueden llevarlo.
- **Un `use client` con props amplias** o un esquema que acepta de más son los puntos que la propia documentación recomienda revisar primero.

### Checklist de revisión

- [ ] ¿Cada Server Action y Route Handler verifica sesión y propiedad del recurso por sí mismo?
- [ ] ¿La autorización vive en un layout o en Proxy en lugar de junto a los datos?
- [ ] ¿Hay acceso a base de datos o `process.env` fuera de una capa `server-only`?
- [ ] ¿Se pasan filas completas a Client Components en lugar de DTOs?
- [ ] ¿Se decide un permiso a partir de `searchParams`, `params` o campos del formulario?
- [ ] ¿Hay secretos en variables `NEXT_PUBLIC_`?

---

## Static shell, PPR y navegación instantánea

Referencia: https://codebase.elmerjacobo.dev/nextjs/cache/static-shell-y-navegacion-instantanea/

### Buenas prácticas

- **Empuja el `await` de `params`, `cookies()`, `headers()` y datos lo más abajo posible**, y rodéalo de `<Suspense>`: cuanto más profundo, más página entra en el shell.
- **Sigue los insights del overlay de desarrollo** (_blocking route_, _blocking-prerender_): nombran la ruta y proponen el arreglo (cachear, mover a Suspense o excluir).
- **Declara `instant = true`** en las rutas clave y bloquea el comportamiento con pruebas E2E.
- **Usa `use cache: private`** para datos que leen `cookies()` o `headers()` directamente y se cachean solo en el navegador; no entra en el static shell.
- **Usa `prefetch={true}` con criterio**: cada enlace prefetcheable cuesta una invocación al servidor.
- **Migra por rutas**: `export const instant = false` deja que un segmento siga bloqueando mientras conviertes el resto.

### Seguridad y rendimiento

- Con Cache Components, **Next.js conserva en el DOM algunas rutas recientes** (`<Activity mode="hidden">`): el estado de componentes (formularios, secciones abiertas) se mantiene al volver, y los Efectos se limpian y recrean al ocultarse y mostrarse.
- **A los bots y crawlers que necesitan los metadatos en `<head>` no se les sirve el shell**: se renderiza la página dinámicamente. Los datos disponibles en el prerender deben estarlo también en la petición o el render puede lanzar un 500.
- Una **página con datos por usuario no es estática**: protege con una comprobación junto a los datos, no solo con el shell.
- `instant` valida en **desarrollo**: Next.js no hace prefetch en `next dev`, así que la sensación real se mide con `next build` y `next start`.

### Checklist de revisión

- [ ] ¿Algún layout hace `await` de `params`, `cookies()` o datos en lo alto del árbol?
- [ ] ¿Cada acceso dinámico tiene un `<Suspense>` cerca, con un _fallback_ útil?
- [ ] ¿Se usa `prefetch` en cientos de enlaces?
- [ ] ¿Hay UI con estado (diálogos, menús) que asume que se desmonta al navegar?
- [ ] ¿Se declara `instant` en un Client Component?
- [ ] ¿Las rutas con datos de sesión usan `use cache: private` o `<Suspense>` en lugar de cachear en el servidor?
