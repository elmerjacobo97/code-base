# Code Base — Reglas de Laravel

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/laravel/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/laravel/

---

## Ciclo de vida de una petición

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/ciclo-de-vida/

### Buenas prácticas

- Mantén `register()` puro: solo bindings al container, nunca consultas a base de datos ni llamadas a otros servicios.
- Si un provider solo registra bindings pesados que no se usan en todas las peticiones, implementa `DeferrableProvider` con `provides()` para cargarlo solo cuando se resuelva.
- Usa `config()` en lugar de `env()` fuera de `config/*.php`: al ejecutar `php artisan config:cache`, `env()` devuelve `null`.

### Seguridad y rendimiento

- En producción ejecuta `php artisan optimize` (cachea configuración, rutas, vistas y eventos) para ahorrar I/O y parseo en cada petición.
- Si despliegas con **Laravel Octane**, la aplicación se arranca una vez y se reutiliza entre peticiones: cualquier estado mutable en `boot()` o en singletons puede filtrarse entre usuarios.

### Checklist de revisión

- [ ] ¿La IA intenta editar `app/Http/Kernel.php` o `RouteServiceProvider` en un proyecto Laravel 11+? Debe usar `bootstrap/app.php`.
- [ ] ¿Hay llamadas a `env()` fuera de la carpeta `config/`?
- [ ] ¿Se resuelven servicios o modelos Eloquent dentro de `register()` en lugar de `boot()`?
- [ ] ¿Se realizan consultas costosas en `AppServiceProvider::boot()` que penalizan cada petición y comando Artisan?

---

## Colas y jobs

Referencia: https://codebase.elmerjacobo.dev/laravel/colas/colas-y-jobs/

### Buenas prácticas

- Haz los jobs **idempotentes**: si se ejecutan dos veces (reintento), el resultado debe ser el mismo.
- Pasa IDs o modelos, no objetos enormes ni closures con estado.
- Define `tries`, `backoff` y `timeout`; los valores por defecto rara vez encajan con APIs externas.
- Supervisa los workers (Supervisor, Laravel Horizon) y reinícialos en cada deploy con `php artisan queue:restart`.

### Seguridad y rendimiento

- Los workers no recargan el código: tras un deploy siguen ejecutando la versión anterior hasta `queue:restart`.
- Revisa `failed_jobs` (`php artisan queue:failed`) y alerta cuando crezca; un job fallido en silencio es un email que nunca llegó.
- No pongas datos sensibles en el payload si la cola no está cifrada; implementa `ShouldBeEncrypted` si hace falta.
- Separa colas por prioridad (`->onQueue('emails')`) para que un lote masivo no bloquee lo urgente.

### Checklist de revisión

- [ ] ¿Hace llamadas lentas (email, APIs, PDFs) dentro de la petición?
- [ ] ¿Los jobs despachados dentro de transacciones usan `afterCommit()`?
- [ ] ¿El `handle()` es idempotente ante reintentos?
- [ ] ¿Define intentos, backoff y manejo de `failed()`?
- [ ] ¿El deploy incluye `queue:restart`?

---

## Migraciones

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/migraciones/

### Buenas prácticas

- Una migración = un cambio lógico. Nombres descriptivos: `add_currency_to_orders_table`.
- Usa `foreignId()->constrained()` para que la base de datos garantice la integridad, no solo el código.
- Indexa las columnas que usas en `where`, `orderBy` y joins.
- Guarda importes en enteros (céntimos) o `decimal`, nunca en `float`.

### Seguridad y rendimiento

- `migrate:fresh`, `migrate:refresh` y `db:wipe` **borran datos**: nunca contra una base de datos real.
- En tablas grandes, añadir índices o cambiar columnas puede bloquear la tabla: planifica ventanas o usa herramientas de migración online.
- En producción ejecuta `php artisan migrate --force` como paso del deploy y revisa antes con `migrate --pretend`.

### Checklist de revisión

- [ ] ¿Edita una migración existente en lugar de crear una nueva?
- [ ] ¿Las claves foráneas usan `constrained()`?
- [ ] ¿Añade columnas obligatorias sin `default` a tablas con datos?
- [ ] ¿`down()` revierte exactamente lo que hace `up()`?
- [ ] ¿Sugiere `migrate:fresh` fuera de un entorno de pruebas?

---

## Testing en Laravel

Referencia: https://codebase.elmerjacobo.dev/laravel/testing/testing/

### Buenas prácticas

- Respeta el runner configurado en `composer.json` (**Pest** o **PHPUnit**); en proyectos nuevos, propón **Pest**.
- Prioriza **Feature tests** para endpoints y flujos de negocio: prueban rutas, middleware, validación, Policies y SQL real en un solo paso. Reserva Unit tests para cálculos o reglas de dominio puras.
- Activa `Http::preventStrayRequests()` en tus tests (o en `TestCase::setUp()`) para fallar inmediatamente si algún código intenta hacer una petición HTTP real por accidente.
- Usa **Model Factories** con estados expresivos (`Order::factory()->paid()->create()`) en lugar de construir arrays manuales duplicados en cada test.
- Prueba siempre tres caminos en cada endpoint importante: éxito (`200`/`201`), entrada inválida (`422`) y falta de permisos (`401`/`403`).

### Seguridad y rendimiento

- **Base de datos de pruebas aislada**: verifica en `phpunit.xml` que `DB_CONNECTION` / `DB_DATABASE` apunten a una base de datos de test; ejecutar `RefreshDatabase` contra una base local compartida borrará tus datos.
- Si tu app usa características propias de Postgres o MySQL (JSONB, `lockForUpdate`, índices parciales), ejecuta la suite de CI contra el mismo motor que producción, no solo SQLite.
- Ejecuta la suite en paralelo con `php artisan test --parallel` cuando crezca.

### Checklist de revisión

- [ ] ¿La IA solo escribió el caso feliz (`200`) y omitió probar autorización (`403`) y validación (`422`)?
- [ ] ¿Mockeó modelos Eloquent innecesariamente en lugar de usar `RefreshDatabase` y factories?
- [ ] ¿Falta `Queue::fake()`, `Mail::fake()` o `Http::fake()` en un test que dispara efectos externos?
- [ ] ¿El test solo comprueba `assertStatus(200)` sin verificar cambios en base de datos (`assertDatabaseHas`) ni el cuerpo de la respuesta?

---

## Validación con Form Requests

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/validacion/

### Buenas prácticas

- Un Form Request por acción (`StorePostRequest`, `UpdatePostRequest`).
- Valida **tipo y límites**: `string`, `integer`, `max`, `in`, `Rule::enum`. Solo `required` no basta.
- Usa `$request->validated()` o `$request->safe()->only([...])`, nunca `$request->all()`.
- Valida también lo que recibes de APIs externas y webhooks, no solo de formularios.

### Seguridad y rendimiento

- La validación del frontend es UX; la del servidor es **seguridad**. Siempre ambas, nunca solo la primera.
- Limita longitudes (`max`) para evitar payloads enormes en base de datos y logs.
- Reglas como `unique` y `exists` hacen consultas: no repitas la misma consulta en el controlador.

### Checklist de revisión

- [ ] ¿Usa `$request->all()` o `$request->input()` sin validar?
- [ ] ¿`authorize()` devuelve `true` sin comprobar nada?
- [ ] ¿Las reglas validan tipo y longitud, no solo presencia?
- [ ] ¿`unique` ignora el registro actual al actualizar?
- [ ] ¿Valida archivos por tipo real y tamaño?

---

## Autorización con policies

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/autorizacion/

### Buenas prácticas

- Toda ruta que lee o modifica un recurso de un usuario necesita **autorización**, no solo `auth`.
- Una sola fuente de verdad: la regla en la policy, usada desde rutas, controladores y vistas.
- Ocultar un botón en la vista **no** es autorización; la comprobación real va en el servidor.
- Escribe tests que verifiquen el 403 cuando otro usuario intenta la acción.

### Seguridad y rendimiento

- El fallo más común en APIs es el **IDOR**: cambiar el ID en la URL (`/orders/124`) y ver datos de otro usuario. Lo evita la policy o filtrar por el usuario actual.
- Los métodos `before()` de una policy (por ejemplo, admins) se ejecutan antes que todo: úsalos con cuidado.
- Si la policy consulta relaciones, cárgalas antes en listados para no provocar N+1 con `@can`.

### Checklist de revisión

- [ ] ¿Las rutas de recursos tienen autorización además de `auth`?
- [ ] ¿Los listados filtran por el usuario o el tenant actual?
- [ ] ¿La lógica de permisos está duplicada fuera de las policies?
- [ ] ¿Solo oculta botones en la vista sin comprobar en el servidor?
- [ ] ¿Hay tests que prueben el 403?

---

## Eloquent

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/eloquent/

### Buenas prácticas

- Declara siempre la lista exacta de campos asignables (`#[Fillable]` en Laravel 13+ o `protected $fillable` en Laravel 11–12, según `composer.json`) y oculta campos sensibles (`#[Hidden]` / `$hidden`).
- Pasa a `create()`/`update()` solo `$request->validated()`, nunca `$request->all()`.
- Usa Backed Enums con cast en lugar de strings mágicos para estados.
- Activa el modo estricto en desarrollo para detectar errores pronto:

```php
// AppServiceProvider::boot()
Model::shouldBeStrict(! $this->app->isProduction());
```

### Seguridad y rendimiento

- Desactivar la protección (`Model::unguard()`, `#[Guarded([])]`) abre la puerta a la asignación masiva de campos sensibles.
- `#[Hidden]` evita que `password` o tokens salgan en respuestas JSON.
- `whereRaw` / `DB::raw` con variables concatenadas permiten **inyección SQL**: usa bindings (`whereRaw('price > ?', [$min])`).
- Para recorrer muchas filas usa `chunkById()` o `lazy()` en lugar de `all()`.

### Checklist de revisión

- [ ] ¿Usa `$request->all()` con `create`, `update` o `fill`?
- [ ] ¿Los modelos tienen `#[Fillable]` (o `$fillable`) acotado?
- [ ] ¿Hay SQL crudo con variables concatenadas?
- [ ] ¿Filtra o cuenta en PHP lo que podría hacer la base de datos?
- [ ] ¿Expone campos sensibles al serializar el modelo?

---

## Service Container e inyección de dependencias

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/service-container/

### Buenas prácticas

- Usa PHP moderno estricto en tus clases: `declare(strict_types=1);`, tipos explícitos en parámetros, retornos y propiedades, Backed Enums y clases `readonly` / DTOs cuando aporten claridad.
- Prefiere **inyección por constructor** frente a llamar `app(MyService::class)` dentro de métodos: hace explícitas las dependencias y facilita el testing.
- Usa `scoped()` (o `#[Scoped]`) en lugar de `singleton()` para cualquier servicio que guarde estado de la petición, usuario o tenant actual.
- Las **Facades** son cómodas en controladores y rutas, pero en servicios de dominio suele convenir inyectar interfaces o usar atributos (`#[Config]`, `#[Log]`) para mantener las dependencias claras.

### Seguridad y rendimiento

- **Fuga de datos entre usuarios**: un `singleton` con propiedades mutables (tenant, usuario, caché en memoria) es una vulnerabilidad grave bajo **Octane** o workers de cola. Usa `scoped` o haz el servicio stateless.
- Evita usar `app()->make()` dentro de bucles grandes; inyecta la dependencia una sola vez.

### Checklist de revisión

- [ ] ¿Hay `new SomeService(...)` dentro de controladores o servicios en lugar de inyección por constructor?
- [ ] ¿Se usa `singleton()` para una clase que guarda propiedades mutables por petición o tenant?
- [ ] ¿Se abusa del Service Locator (`app(...)`, `resolve(...)`) escondiendo dependencias?
- [ ] ¿Se crean interfaces y bindings en `AppServiceProvider` para clases que solo tienen una implementación sin necesidad de intercambio?

---

## Autenticación y Sanctum

Referencia: https://codebase.elmerjacobo.dev/laravel/seguridad/autenticacion-y-sanctum/

### Buenas prácticas

- Para SPAs en el mismo dominio (o subdominio), usa autenticación por **cookies HttpOnly + CSRF** de Sanctum en lugar de guardar tokens en `localStorage` (donde un XSS podría robarlos).
- Al cerrar sesión, invalida la sesión y regenera el token CSRF (`$request->session()->invalidate()` y `$request->session()->regenerateToken()`).
- Emite tokens API con `abilities` concretas y `expiresAt`; evita crear tokens con `['*']` sin caducidad.
- Protege los endpoints de login, registro y reset de contraseña con **rate limiting** (`throttle`).

### Seguridad y rendimiento

- **CSRF**: nunca desactives la protección CSRF en `routes/web.php`, salvo en webhooks externos que verifiques mediante firma criptográfica (por ejemplo, HMAC de Stripe).
- **Enumeración de cuentas**: devuelve un error genérico al fallar el login (`__('auth.failed')`) sin revelar si el correo existe o si solo falló la contraseña.
- En el modelo `User`, usa el cast `'password' => 'hashed'` y `#[Hidden(['password', 'remember_token'])]` para garantizar hashing automático y evitar fugas en JSON.

### Checklist de revisión

- [ ] ¿El login olvida `$request->session()->regenerate()` o el logout olvida `invalidate()` + `regenerateToken()`?
- [ ] ¿Se excluyen rutas del middleware CSRF en `bootstrap/app.php` sin una firma criptográfica equivalente?
- [ ] ¿Los tokens de Sanctum se crean con `['*']` y sin `expiresAt`?
- [ ] ¿Falta rate limiting en login, registro o endpoints de emisión de tokens?
- [ ] ¿La respuesta de error en login distingue entre "usuario no existe" y "contraseña incorrecta"?

---

## Relaciones y el problema N+1

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/relaciones-y-n-mas-1/

### Buenas prácticas

- Carga con `with()` toda relación que uses dentro de un bucle o una vista de listado.
- Usa `withCount`, `withSum`, `withExists` cuando solo necesitas un agregado.
- Selecciona columnas en relaciones grandes (`'author:id,name'`), incluyendo siempre la clave.
- Si ya tienes la colección, usa `$posts->load('author')` o `loadMissing()`.

### Seguridad y rendimiento

- El N+1 no se nota con 10 filas en local y tumba la base de datos con 10 000 en producción.
- Los API Resources que acceden a relaciones también provocan N+1: usa `whenLoaded('author')`.
- Herramientas como Laravel Debugbar o Telescope muestran el número de consultas por petición.

### Checklist de revisión

- [ ] ¿Hay accesos a relaciones dentro de `foreach` o en vistas de listado sin `with()`?
- [ ] ¿Cuenta o suma cargando la colección completa?
- [ ] ¿Está activado `preventLazyLoading` en desarrollo?
- [ ] ¿Los Resources usan `whenLoaded` para relaciones opcionales?

---

## Rutas y controladores

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/rutas-y-controladores/

### Buenas prácticas

- Pon nombre (`->name(...)`) a las rutas y genera URLs con `route()` o `to_route()`: evita rutas hardcodeadas repartidas por vistas y controladores.
- Usa `Route::resource()` / `Route::apiResource()` para CRUD estándar y controladores **invokables** (`__invoke`) cuando una acción no encaja en CRUD (como publicar, exportar o cancelar).
- Evita closures en archivos de rutas de producción: `php artisan route:cache` falla si hay rutas basadas en closures.
- Mantén los controladores delgados: reciben la petición (Form Request), autorizan (Policy), delegan la lógica de negocio a **Action classes** (`app/Actions/`, una acción por clase usando Eloquent directo sin capa Repository innecesaria) y devuelven la respuesta.
- En endpoints JSON, serializa siempre con **API Resources** (`JsonResource` + `whenLoaded()`) para fijar el contrato y evitar fugas de columnas o N+1.

### Seguridad y rendimiento

- **IDOR (Insecure Direct Object Reference)**: el Route Model Binding comprueba que el recurso existe, **no** que el usuario actual tenga permiso para verlo. Combina siempre `scopeBindings()` con Policies (`Gate::authorize()` o middleware `can`).
- Usa `php artisan route:cache` en producción para compilar la tabla de rutas en un solo archivo PHP.

### Checklist de revisión

- [ ] ¿La IA dejó rutas con closures que rompen `route:cache`?
- [ ] En rutas anidadas (`/teams/{team}/invoices/{invoice}`), ¿falta `->scopeBindings()`?
- [ ] ¿El controlador contiene cientos de líneas de consultas y lógica de negocio que deberían estar en una clase Action/Service?
- [ ] ¿Se validan permisos (Policy/Gate) además del Route Model Binding?

---

## Consultas y transacciones

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/consultas-y-transacciones/

### Buenas prácticas

- Usa `DB::transaction()` siempre que dos o más escrituras deban triunfar o fallar juntas; pasa `attempts: 5` en rutas con alta concurrencia para reintentar deadlocks transitorios.
- Mantén las transacciones **cortas**: nunca hagas llamadas HTTP externas ni envíes correos dentro de `DB::transaction()` (mantienes locks abiertos y agotas conexiones).
- Cuando necesites expresiones SQL nativas (`whereRaw`, `selectRaw`, `orderByRaw`), pasa **siempre** los valores en el array de bindings (`?`) y valida nombres de columna contra una lista blanca.
- Prefiere `count()`, `exists()` y `sum()` en SQL frente a `$query->get()->count()` en PHP.

### Seguridad y rendimiento

- **SQL injection en ordenación dinámica**: PDO no puede parametrizar nombres de columna ni `ASC`/`DESC`. Si el cliente envía `?sort=created_at`, valida siempre contra una lista blanca (`in_array($sort, ['created_at', 'total'], true)`).
- **`chunk()` mientras mutas la condición**: si filtras por `where('processed', false)` y dentro del chunk pones `processed = true`, `chunk()` usa `OFFSET` y **saltará la mitad de los registros**. Usa `chunkById()` o `lazyById()`.

### Checklist de revisión

- [ ] ¿Hay variables interpoladas (`"$var"`) dentro de `DB::raw()`, `whereRaw()`, `selectRaw()` u `orderByRaw()`?
- [ ] ¿Acepta `orderBy($request->input('sort'))` sin una lista blanca de columnas permitidas?
- [ ] ¿Hay operaciones de saldo, inventario o cupones que leen y actualizan sin `DB::transaction()` + `lockForUpdate()`?
- [ ] ¿Se hacen llamadas a APIs externas (`Http::post`) dentro de una transacción abierta?

---

## Middleware

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/middleware/

### Buenas prácticas

- Usa middleware solo para preocupaciones transversales de HTTP (auth, tenant, cabeceras, rate limiting); la validación de campos pertenece a Form Requests y los permisos sobre un modelo a Policies.
- Usa `withMiddleware()->web(append: [...])` y `api(prepend: [...])` para modificar los grupos por defecto sin sobrescribir todo el stack de Laravel.
- Si necesitas trabajo ligero después de enviar la respuesta al navegador, implementa `terminate(Request $request, Response $response): void` (middleware terminable) o usa `defer()`.

### Seguridad y rendimiento

- El orden importa: un middleware que lee `$request->user()` debe ejecutarse **después** de la sesión y la autenticación (`auth` / `auth:sanctum`).
- No metas consultas pesadas en middleware global: se ejecutará en **todas** las peticiones, incluidas rutas públicas o health checks (`/up`).

### Checklist de revisión

- [ ] ¿La IA intenta registrar middleware en un `app/Http/Kernel.php` inexistente en lugar de `bootstrap/app.php`?
- [ ] ¿Se devuelve siempre la respuesta de `$next($request)`?
- [ ] ¿Hay consultas a base de datos en middleware global que deberían vivir solo en un grupo o ruta concreta?
- [ ] ¿Se usa middleware para validar formularios o sustituir Policies sobre modelos?
