# Eskala Book — Índice de reglas de Laravel

> Generado automáticamente desde `src/content/notes/laravel/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Ciclo de vida de una petición](rules/ciclo-de-vida.md): Qué ocurre desde public/index.php hasta que Laravel devuelve una respuesta HTTP.
- [Colas y jobs](rules/colas-y-jobs.md): Mover trabajo lento fuera de la petición HTTP de forma fiable y reintentable.
- [Migraciones](rules/migraciones.md): Control de versiones del esquema de base de datos y cómo cambiarlo sin perder datos.
- [Testing en Laravel](rules/testing.md): Feature tests con RefreshDatabase, factories y fakes (Queue, Http) para verificar comportamiento real sin dependencias externas.
- [Validación con Form Requests](rules/validacion.md): Validar la entrada en el borde con clases dedicadas y usar solo los datos validados.
- [Autorización con policies](rules/autorizacion.md): Decidir quién puede hacer qué sobre cada modelo, en un solo lugar.
- [Eloquent](rules/eloquent.md): El ORM de Laravel, asignación masiva, casts y cómo proteger los modelos.
- [Service Container e inyección de dependencias](rules/service-container.md): Cómo Laravel resuelve clases automáticamente y la diferencia entre bind, singleton y scoped.
- [Autenticación y Sanctum](rules/autenticacion-y-sanctum.md): Guards, sesiones con protección CSRF y tokens de API con abilities y caducidad en Laravel Sanctum.
- [Relaciones y el problema N+1](rules/relaciones-y-n-mas-1.md): Cómo definir relaciones en Eloquent y cargarlas sin lanzar una consulta por fila.
- [Rutas y controladores](rules/rutas-y-controladores.md): Definición de endpoints, Route Model Binding con scope y controladores delgados.
- [Consultas y transacciones](rules/consultas-y-transacciones.md): Cuándo usar Query Builder, cómo procesar millones de filas sin agotar RAM y transacciones con lockForUpdate.
- [Middleware](rules/middleware.md): Interceptar peticiones y respuestas HTTP y registrar middleware en bootstrap/app.php.
