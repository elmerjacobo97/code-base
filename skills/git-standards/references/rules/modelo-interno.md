# Modelo interno y las tres áreas

Referencia: https://codebase.elmerjacobo.dev/git/fundamentos/modelo-interno/

## Buenas prácticas

- Piensa siempre en términos de **punteros moviéndose sobre un grafo inmutable**: `commit` crea un nodo nuevo y mueve la rama actual; `switch` mueve `HEAD`; `reset` mueve la rama a otro hash.
- Comprueba `git status -sb` antes de hacer `merge`, `rebase` o `pull` para no mezclar cambios sin guardar con operaciones de historial.
- Confía en que un commit ya creado **no se borra de inmediato** aunque muevas una rama: mientras siga en `.git/objects`, es recuperable mediante `reflog` hasta que expire la recolección de basura (`git gc`).

## Seguridad y rendimiento

- **Inmutabilidad por hash**: como cada commit incluye el hash de su `tree` y de sus padres, nadie puede alterar un commit antiguo sin cambiar toda la cadena posterior.
- **Packfiles**: cuando acumulas muchos objetos sueltos, Git los comprime en archivos `.pack` usando compresión delta entre blobs similares; por eso guardar instantáneas completas ocupa muy poco espacio.
- Nunca edites manualmente archivos dentro de `.git/objects` ni sincronices un repositorio `.git` vivo con carpetas como Dropbox, OneDrive o iCloud: corrompen `.git/index` y las referencias.

## Checklist de revisión

- [ ] ¿La IA afirma que Git guarda solo diffs entre commits o que crear ramas duplica archivos en disco?
- [ ] ¿Sugiere comandos que tocan archivos internos dentro de `.git/` en lugar de usar subcomandos oficiales (`git rev-parse`, `git update-ref`, `git symbolic-ref`)?
- [ ] ¿Recomienda usar `git diff` sin `--staged` para verificar lo que entrará en el commit?
