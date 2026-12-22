# Rutas y controladores

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/rutas-y-controladores/

## Buenas prácticas

- Pon nombre (`->name(...)`) a las rutas y genera URLs con `route()` o `to_route()`: evita rutas hardcodeadas repartidas por vistas y controladores.
- Usa `Route::resource()` / `Route::apiResource()` para CRUD estándar y controladores **invokables** (`__invoke`) cuando una acción no encaja en CRUD (como publicar, exportar o cancelar).
- Evita closures en archivos de rutas de producción: `php artisan route:cache` falla si hay rutas basadas en closures.
- Mantén los controladores delgados: reciben la petición (Form Request), autorizan (Policy), delegan la lógica de negocio a **Action classes** (`app/Actions/`, una acción por clase usando Eloquent directo sin capa Repository innecesaria) y devuelven la respuesta.
- En endpoints JSON, serializa siempre con **API Resources** (`JsonResource` + `whenLoaded()`) para fijar el contrato y evitar fugas de columnas o N+1.

## Seguridad y rendimiento

- **IDOR (Insecure Direct Object Reference)**: el Route Model Binding comprueba que el recurso existe, **no** que el usuario actual tenga permiso para verlo. Combina siempre `scopeBindings()` con Policies (`Gate::authorize()` o middleware `can`).
- Usa `php artisan route:cache` en producción para compilar la tabla de rutas en un solo archivo PHP.

## Checklist de revisión

- [ ] ¿La IA dejó rutas con closures que rompen `route:cache`?
- [ ] En rutas anidadas (`/teams/{team}/invoices/{invoice}`), ¿falta `->scopeBindings()`?
- [ ] ¿El controlador contiene cientos de líneas de consultas y lógica de negocio que deberían estar en una clase Action/Service?
- [ ] ¿Se validan permisos (Policy/Gate) además del Route Model Binding?
