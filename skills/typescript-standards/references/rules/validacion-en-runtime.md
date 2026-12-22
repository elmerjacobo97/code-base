# Validación en runtime y satisfies

Referencia: https://codebase.elmerjacobo.dev/typescript/validacion-en-runtime/

## Buenas prácticas

- Trata cualquier `JSON.parse()`, `response.json()`, `process.env`, query param o mensaje de `postMessage` como `unknown` hasta que pase por un validador o type guard.
- Respeta el validador que ya use el repositorio (Zod, Valibot, ArkType…); si no hay ninguno, propón Zod y deriva los tipos desde el schema (`z.infer`).
- Usa `safeParse()` cuando el fallo es un flujo esperado (entrada de usuario o respuesta de API) y `parse()` cuando el fallo debe abortar el proceso (arranque).
- Prefiere `satisfies` sobre anotaciones amplias (`: Record<string, ...>`) y sobre aserciones (`as`).

## Seguridad y rendimiento

- **Confiar en `as` es un hueco de seguridad**: si un endpoint confía en `req.body as UpdateUserDto`, un atacante puede enviar tipos inesperados (objetos en lugar de strings, arrays gigantes, campos extra).
- Valida una sola vez en el borde de entrada (controller, loader, cliente HTTP); dentro del dominio ya puedes confiar en los tipos sin revalidar en cada función interna.

## Checklist de revisión

- [ ] ¿Hay `await res.json() as MiTipo` o `JSON.parse(str) as MiTipo` sin validación real?
- [ ] ¿Aparece `as unknown as ...` o `as any` para silenciar un error del compilador?
- [ ] ¿Se duplican interfaces a mano que ya podrían derivarse con `z.infer<typeof schema>`?
- [ ] ¿Se leen `process.env.*` con `!` (`process.env.API_KEY!`) en lugar de validarlos al arrancar?
