# Code Base — Reglas de Ingeniería web

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/conceptos/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/conceptos/

---

## Seguridad web y OWASP

Referencia: https://codebase.elmerjacobo.dev/conceptos/seguridad-web/

### Buenas prácticas

- Comprueba **propiedad o permisos** en cada lectura y escritura de recursos (`/orders/:id`): que un usuario esté autenticado no significa que pueda acceder a los pedidos de otro (IDOR).
- Guarda secretos (claves API, tokens de base de datos, secretos JWT) en variables de entorno o un gestor de secretos, **nunca** en el repositorio ni en variables públicas del frontend (`NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`).
- Si necesitas renderizar HTML proveniente del usuario (Markdown, editores ricos), sanitízalo con una librería probada (como DOMPurify) antes de inyectarlo.
- Aplica rate limiting en login, recuperación de contraseña y endpoints costosos.

### Seguridad y rendimiento

- Un secreto subido una sola vez a un commit de Git debe considerarse **comprometido**: borrarlo en un commit posterior no basta, hay que **rotar la clave** de inmediato.
- Usa algoritmos de hashing lentos diseñados para contraseñas (`Argon2id` o `bcrypt`), nunca `SHA-256` ni `MD5`.
- Valida el tamaño máximo de payloads y archivos subidos en el servidor y en el proxy inverso para frenar denegación de servicio (DoS).

### Checklist de revisión

- [ ] ¿Usa `innerHTML`, `dangerouslySetInnerHTML`, `v-html` o `{@html}` con contenido sin sanitizar?
- [ ] ¿Construye consultas SQL o comandos shell (`exec(...)`) interpolando variables del usuario?
- [ ] ¿Falta comprobación de permisos sobre el recurso (solo comprueba que hay sesión)?
- [ ] ¿Desactiva CORS con `Access-Control-Allow-Origin: *` junto con `credentials: true` o ignora verificación TLS (`rejectUnauthorized: false`)?
- [ ] ¿Hardcodea claves, contraseñas o tokens de ejemplo dentro del código?

---

## Rendimiento web y caché

Referencia: https://codebase.elmerjacobo.dev/conceptos/rendimiento-web/

### Buenas prácticas

- **Mide antes de optimizar**: usa DevTools (Performance / Network), Lighthouse y métricas de usuarios reales (RUM) antes de reescribir código a ciegas.
- Reserva siempre `width` y `height` (o `aspect-ratio`) en imágenes, vídeos e iframes para mantener CLS en `0`.
- Nunca pongas `loading="lazy"` en la imagen principal visible arriba del pliegue (empeora el LCP).
- Sirve imágenes en formatos modernos (`WebP` / `AVIF`) y fuentes self-hosted con `font-display: swap`.
- Reduce el JavaScript en el hilo principal: divide código pesado con `import()` dinámico y evita trabajo síncrono largo durante eventos de clic o escritura (protege el INP).

### Seguridad y rendimiento

- **Caché compartida con datos privados**: marcar como `public` una respuesta que depende de cookies o `Authorization` puede servir la cuenta de un usuario a otro desde el CDN.
- **Invalidación de caché**: usa hashes en el nombre del archivo (`app.8f3a1c.js`) para poder usar `immutable` sin preocuparte de que los clientes queden atrapados en una versión vieja.

### Checklist de revisión

- [ ] ¿Se añade `loading="lazy"` indiscriminadamente a la imagen hero o principal?
- [ ] ¿Hay imágenes sin `width`/`height` ni `aspect-ratio` que provocarán saltos de layout (CLS)?
- [ ] ¿Hay búsquedas `.find()` o `.includes()` dentro de un `.map()` o `.filter()` sobre listas que pueden crecer?
- [ ] ¿Se cachean respuestas privadas sin `private, no-store` o sin `Vary` adecuado?

---

## SEO técnico

Referencia: https://codebase.elmerjacobo.dev/conceptos/seo-tecnico/

### Buenas prácticas

- **SSG o SSR para páginas públicas**: contenido de marketing, blogs, documentación y catálogos debe llegar ya renderizado en el HTML inicial con semántica limpia (`<main>`, `<article>`, `<time datetime>`). A diferencia de Googlebot, la mayoría de bots y fetchers de LLMs **no ejecutan JavaScript**.
- Un único `<h1>` claro por página y jerarquía de encabezados ordenada (`h1` → `h2` → `h3`), sin saltar niveles solo por tamaño visual.
- Mantén una política coherente de barras finales (`trailingSlash`) y redirige `http://` y `www` hacia una sola URL canónica (`301`).
- Marca las páginas 404, resultados de búsqueda internos y paneles privados con `<meta name="robots" content="noindex" />` (y devuelve código HTTP `404` real, no `200`).
- Genera `sitemap.xml` y `robots.txt` de forma automática en el build, definiendo una política explícita para bots de IA (distinguiendo crawlers de búsqueda/cita como `OAI-SearchBot` o `PerplexityBot` de bots de entrenamiento como `GPTBot` o `CCBot`).
- En sitios de documentación, blogs técnicos o producto, expón `/llms.txt` (índice estructurado según [llmstxt.org](https://llmstxt.org)) y datos estructurados JSON-LD con atribución y frescura (`author`, `publisher`, `datePublished`, `dateModified`, `sameAs`).

### Seguridad y rendimiento

- **Soft 404**: devolver HTTP `200 OK` con un mensaje "Página no encontrada" hace que el buscador desperdicie presupuesto de rastreo e indexe errores. Devuelve siempre `404` o `410`.
- **Escapado en JSON-LD**: si generas JSON-LD dinámico con datos de usuario o títulos con `</script>`, escapa `<` como `\u003c` para evitar cerrar la etiqueta `<script>` (XSS).

### Checklist de revisión

- [ ] ¿Todas las páginas comparten el mismo `<title>` o `<meta name="description">` genérico?
- [ ] ¿El `canonical` o `og:image` usa rutas relativas en lugar de URLs absolutas?
- [ ] ¿Falta `noindex` en la página `404` o en entornos de staging/preview?
- [ ] ¿Se usan `<div>` o `<span>` con `onClick` en lugar de `<a href>` reales para la navegación (los crawlers no siguen `onClick`)?
- [ ] ¿El contenido público depende de CSR puro (dejando un HTML vacío para bots de IA que no ejecutan JS)?
- [ ] ¿`robots.txt` bloquea o permite bots de IA por accidente sin distinguir búsqueda/cita frente a entrenamiento, o falta `/llms.txt` en un sitio de documentación/producto?

---

## Arquitectura y diseño de software

Referencia: https://codebase.elmerjacobo.dev/conceptos/arquitectura/

### Buenas prácticas

- **Regla de tres (no abstraigas antes de tiempo)**: espera a tener al menos dos o tres casos reales antes de crear una abstracción genérica. Una mala abstracción cuesta mucho más que un poco de duplicación.
- **Empuja el I/O hacia los bordes**: recibe datos ya cargados en funciones puras de dominio y devuelve resultados; deja las consultas y llamadas de red en la capa de aplicación/infraestructura.
- **Organiza por funcionalidad (feature/vertical slice)** cuando el proyecto crezca: mantener juntos el controlador, la validación, los tests y el servicio de `billing/` facilita navegar y borrar código obsoleto.
- **Dependencias en una sola dirección**: la capa HTTP/UI conoce la lógica de negocio; la lógica de negocio nunca debe importar `Request`, `Response` ni componentes de UI.
- **Código legible antes que "listo"**: usa _early returns_ para evitar anidación profunda, funciones enfocadas y nombres explícitos orientados al dominio (`approveInvoice`, `retryableError`) en lugar de genéricos (`handleData`, `processItem`).

### Seguridad y rendimiento

- **Límites claros reducen bugs de seguridad**: cuando toda entrada pasa por un punto único de validación y autorización (middleware / Form Request / use case), es mucho más difícil dejar un endpoint desprotegido por olvido.
- **Sobreingeniería oculta problemas de rendimiento**: múltiples capas de repositorios genéricos suelen esconder N+1 o impedir consultas específicas optimizadas en SQL.

### Checklist de revisión

- [ ] ¿La IA generó interfaces `IFooRepository`, factories y clases abstractas para algo que solo tiene una implementación?
- [ ] ¿O al revés: metió validación, consultas SQL, reglas de negocio y envíos de correo todo dentro de un solo handler o componente?
- [ ] ¿La lógica de dominio importa detalles del framework HTTP (`Request`, cookies, headers)?
- [ ] ¿Creó una jerarquía de herencia de 3+ niveles donde bastaba composición o funciones puras?

---

## HTTP y diseño de APIs

Referencia: https://codebase.elmerjacobo.dev/conceptos/http-y-apis/

### Buenas prácticas

- Nunca uses `GET` para operaciones que modifican estado (crear, borrar, cerrar sesión): los bots, prefetches del navegador y enlaces compartidos disparan `GET` automáticamente.
- Distingue siempre **`401`** (no estás autenticado) de **`403`** (estás autenticado, pero no tienes permiso).
- Usa **claves de idempotencia** (`Idempotency-Key`) en operaciones críticas con `POST` (cobros, envíos, creación de pedidos) para que un reintento por red lenta no duplique la acción.
- Aplica límites explícitos de página (`limit` máximo, por ejemplo `100`) y usa un contrato de error uniforme en toda la API (RFC 9457 _Problem Details_ o `{ error: { code, message, requestId } }`).

### Seguridad y rendimiento

- **Compresión y campos acotados**: evita devolver tablas enteras o campos internos (`password_hash`, `internal_notes`) serializando modelos crudos; usa DTOs o Resources explícitos.
- **No expongas stack traces en `500`**: registra el detalle completo en logs con un `request_id` y devuelve al cliente solo un mensaje genérico junto a ese ID para soporte.
- Configura timeouts y rate limits por IP/usuario para evitar que un cliente lento o abusivo agote los workers del servidor.

### Checklist de revisión

- [ ] ¿Devuelve `200 OK` con `{ success: false }` en lugar de `4xx`/`5xx` reales?
- [ ] ¿Usa `GET` para una acción que modifica o borra datos?
- [ ] ¿Confunde `401` (sin sesión) con `403` (sin permisos) o `400` con `422`?
- [ ] ¿Hay endpoints de listado sin paginación ni límite máximo de resultados?
- [ ] ¿Se filtran mensajes de excepciones internas o SQL en respuestas `500`?

---

## Formateo, linting y análisis estático

Referencia: https://codebase.elmerjacobo.dev/conceptos/formateo-y-linting/

### Buenas prácticas

- **Un solo formateador por tipo de archivo**: nunca ejecutes Prettier y Biome (o ESLint con reglas de formato) sobre los mismos archivos; si usas Prettier + ESLint, desactiva las reglas de formato en ESLint (`eslint-config-prettier`).
- **Respeta siempre el tooling ya configurado en el repo** (`.prettierrc`, `biome.json`, `oxlintrc.json`, `pint.json`): no introduzcas una segunda herramienta en un PR de una feature.
- **Automatiza en CI y pre-commit**, no en revisiones humanas ni en prompts de IA: todo error mecánico (comillas, imports sin usar, indentación) debe vivir en el formateador/linter, no en `AGENTS.md` ni en comentarios de PR.
- Elige la herramienta según los archivos reales del proyecto: **Biome** (o **Oxlint + Oxfmt/Prettier**) para proyectos JS/TS modernos; **Prettier** cuando necesites soporte sólido para `.astro`, `.md` o templates; **Laravel Pint + Larastan** en Laravel/PHP.
- Incluye un archivo `.editorconfig` básico y los scripts `format` + `format:check` (o `--test`) para que tanto humanos como agentes verifiquen el formato con un único comando determinista.

### Seguridad y rendimiento

- **Formateo de golpe en repos existentes**: si cambias de formateador o de estilo en un proyecto en marcha, hazlo en un **commit aislado** y añádelo a `.git-blame-ignore-revs` para no ensuciar `git blame`.
- **Hooks rápidos**: limita `pre-commit` solo a archivos en _staging_ (`lint-staged` / `biome check --staged`) y deja el chequeo completo del repo para CI; si un hook tarda 30 segundos, el equipo acabará usando `--no-verify`.

### Checklist de revisión

- [ ] ¿La IA instaló un segundo formateador o linter (por ejemplo Prettier en un repo con `biome.json`, o ESLint en uno con Oxlint)?
- [ ] ¿Añadió `eslint-disable`, `biome-ignore` o `@ts-ignore` para callar un aviso real en lugar de arreglar el código?
- [ ] ¿Reformateó archivos no relacionados con el cambio actual ensuciando el diff?
- [ ] ¿Dejó sin ejecutar el comando de verificación del repo (`format:check`, `lint`, `pint --test`) antes de dar la tarea por terminada?
- [ ] ¿Escribió reglas cosméticas en `CLAUDE.md`/`AGENTS.md` que deberían ser configuración del formateador/linter?
