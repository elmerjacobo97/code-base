# Rescate con reflog y depuración con bisect

Referencia: https://codebase.elmerjacobo.dev/git/rescate/reflog-y-bisect/

## Buenas prácticas

- **No entres en pánico tras un `reset --hard` o un rebase roto**: si los cambios estaban comiteados, siguen intactos en `.git/objects`. Ejecuta `git reflog` antes de ejecutar nada destructivo o `git gc`.
- **Crea una rama de rescate (`git switch -c rescue HEAD@{n}`)** en lugar de sobreescribir tu rama directamente: te permite comparar ambas versiones con `git diff` antes de decidir.
- **Escribe primero un test mínimo que reproduzca el bug** (fuera del seguimiento de Git o en `/tmp/repro.sh`) y pásalo a `git bisect run`: es más rápido y menos propenso a error humano que probar manualmente.
- **Commits atómicos y compilables multiplican el valor de `bisect`**: si cada commit pasa el build, casi nunca tendrás que usar `git bisect skip`.

## Seguridad y rendimiento

- **Qué NO puede rescatar `git reflog`**: archivos que editaste en el working tree y borraste con `git restore` o `git reset --hard` **sin haberlos comiteado nunca** (salvo si llegaron a pasar por `git add`, en cuyo caso sus blobs sueltos pueden rastrearse con `git fsck --lost-found`).
- Los términos de `bisect` pueden personalizarse (`git bisect start --term-old=fast --term-new=slow`) cuando investigas regresiones de rendimiento o el commit exacto en que se arregló un comportamiento.

## Checklist de revisión

- [ ] ¿La IA afirma que un commit borrado con `git reset --hard` o `git branch -D` se perdió para siempre sin mencionar `git reflog`?
- [ ] ¿Olvida incluir `git bisect reset` al terminar una sesión de bisect?
- [ ] ¿Sugiere ejecutar `git gc --prune=now` como paso de diagnóstico cuando podría destruir objetos recuperables?
- [ ] ¿Propone recorrer commits manualmente uno por uno en vez de usar `git bisect run` cuando existe un test automatizable?
