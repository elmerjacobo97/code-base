# Service Container e inyección de dependencias

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/service-container/

## Buenas prácticas

- Usa PHP moderno estricto en tus clases: `declare(strict_types=1);`, tipos explícitos en parámetros, retornos y propiedades, Backed Enums y clases `readonly` / DTOs cuando aporten claridad.
- Prefiere **inyección por constructor** frente a llamar `app(MyService::class)` dentro de métodos: hace explícitas las dependencias y facilita el testing.
- Usa `scoped()` (o `#[Scoped]`) en lugar de `singleton()` para cualquier servicio que guarde estado de la petición, usuario o tenant actual.
- Las **Facades** son cómodas en controladores y rutas, pero en servicios de dominio suele convenir inyectar interfaces o usar atributos (`#[Config]`, `#[Log]`) para mantener las dependencias claras.

## Seguridad y rendimiento

- **Fuga de datos entre usuarios**: un `singleton` con propiedades mutables (tenant, usuario, caché en memoria) es una vulnerabilidad grave bajo **Octane** o workers de cola. Usa `scoped` o haz el servicio stateless.
- Evita usar `app()->make()` dentro de bucles grandes; inyecta la dependencia una sola vez.

## Checklist de revisión

- [ ] ¿Hay `new SomeService(...)` dentro de controladores o servicios en lugar de inyección por constructor?
- [ ] ¿Se usa `singleton()` para una clase que guarda propiedades mutables por petición o tenant?
- [ ] ¿Se abusa del Service Locator (`app(...)`, `resolve(...)`) escondiendo dependencias?
- [ ] ¿Se crean interfaces y bindings en `AppServiceProvider` para clases que solo tienen una implementación sin necesidad de intercambio?
