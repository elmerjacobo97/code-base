---
title: Validación con Form Requests
description: Validar la entrada en el borde con clases dedicadas y usar solo los datos validados.
level: fundamento
tags: [laravel, validacion, form-request, seguridad]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Un **Form Request** es una clase que valida (y autoriza) una petición **antes** de que llegue al controlador. Si los datos no son válidos, Laravel responde automáticamente: redirige con errores en web o devuelve un **422** con JSON en APIs.

## Cómo funciona

```mermaid
flowchart TD
  A["Petición"] --> B{"authorize()"}
  B -- "false" --> X["403 Forbidden"]:::err
  B -- "true" --> C{"rules()"}
  C -- "falla" --> Y["Redirect con errores o 422 JSON"]:::err
  C -- "pasa" --> D["Controlador recibe el request validado"]:::ok
```

`$request->validated()` devuelve **solo** los campos que tienen reglas. Todo lo demás que envió el cliente se descarta.

## Uso correcto

```php
// php artisan make:request StorePostRequest
class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Post::class);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['required', 'alpha_dash', Rule::unique('posts')],
            'body' => ['required', 'string'],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
```

```php
public function store(StorePostRequest $request): RedirectResponse
{
    $post = $request->user()->posts()->create($request->validated());

    return to_route('posts.edit', $post);
}
```

## Ejemplo real

Al actualizar, la regla `unique` debe ignorar el propio registro, y los campos pueden ser opcionales:

```php
class UpdatePostRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'slug' => ['sometimes', 'alpha_dash', Rule::unique('posts')->ignore($this->route('post'))],
            'status' => ['sometimes', Rule::enum(PostStatus::class)],
        ];
    }
}
```

## Buenas prácticas

- Un Form Request por acción (`StorePostRequest`, `UpdatePostRequest`).
- Valida **tipo y límites**: `string`, `integer`, `max`, `in`, `Rule::enum`. Solo `required` no basta.
- Usa `$request->validated()` o `$request->safe()->only([...])`, nunca `$request->all()`.
- Valida también lo que recibes de APIs externas y webhooks, no solo de formularios.

## Errores comunes

```php
// Bad: validates, but then uses all input (extra fields sneak in)
$request->validate(['title' => 'required']);
Post::create($request->all());

// Good: only validated data reaches the model
Post::create($request->validated());
```

```php
// Bad: authorize() returning true by default "to make it work"
public function authorize(): bool
{
    return true;
}

// Good: real check, or delegate to a policy in the controller
public function authorize(): bool
{
    return $this->user()->can('update', $this->route('post'));
}
```

```php
// Bad: file upload validated only by extension in the name
'avatar' => ['required'],

// Good: checks real type and size
'avatar' => ['required', File::image()->max(2 * 1024)],
```

## Seguridad y rendimiento

- La validación del frontend es UX; la del servidor es **seguridad**. Siempre ambas, nunca solo la primera.
- Limita longitudes (`max`) para evitar payloads enormes en base de datos y logs.
- Reglas como `unique` y `exists` hacen consultas: no repitas la misma consulta en el controlador.

## Al revisar código de IA

- [ ] ¿Usa `$request->all()` o `$request->input()` sin validar?
- [ ] ¿`authorize()` devuelve `true` sin comprobar nada?
- [ ] ¿Las reglas validan tipo y longitud, no solo presencia?
- [ ] ¿`unique` ignora el registro actual al actualizar?
- [ ] ¿Valida archivos por tipo real y tamaño?

## Referencias

- [Validation](https://laravel.com/docs/13.x/validation)
- [Form Request Validation](https://laravel.com/docs/13.x/validation#form-request-validation)
