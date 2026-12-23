# Rebase interactivo y conflictos

Referencia: https://codebase.elmerjacobo.dev/git/integracion/rebase-interactivo-y-conflictos/

## Buenas prácticas

- **Entiende qué significa `ours` y `theirs` según el comando**: en `git merge`, `ours` es tu rama actual y `theirs` la que traes. En **`git rebase` se invierten**: `HEAD` (`ours`) es la rama base (`origin/main`) y `theirs` es el commit tuyo que Git está reaplicando.
- **No uses `git commit` dentro de un rebase pausado**: tras resolver el conflicto, haz `git add <archivo>` y continúa con `git rebase --continue` (usa `git merge --continue` para merges).
- **Ejecuta tests en cada paso crítico** con `git rebase -x "pnpm test" origin/main`: Git corre el comando tras cada commit y se detiene automáticamente si alguno rompe la suite.
- **Usa `cherry-pick` con moderación**: como crea un commit con otro hash, duplicar muchos commits entre ramas dificulta futuras fusiones. Úsalo para hotfixes puntuales hacia ramas de release.

## Seguridad y rendimiento

- `git diff --check` devuelve código de salida distinto de cero si detecta marcadores de conflicto sin resolver (`<<<<<<<`, `=======`, `>>>>>>>`) o espacios sobrantes: úsalo antes de continuar un rebase o como chequeo en CI.
- Si `git rerere` grabó una resolución equivocada, bórrala con `git rerere forget <archivo>` para evitar que se vuelva a aplicar automáticamente.

## Checklist de revisión

- [ ] ¿La IA confunde `ours` y `theirs` al explicar o resolver un conflicto durante un `rebase`?
- [ ] ¿Sugiere `git commit -m "..."` en medio de un rebase pausado en lugar de `git rebase --continue`?
- [ ] ¿Resuelve un conflicto descartando todo un bloque con `--ours`/`--theirs` sin comprobar si se pierden cambios de seguridad o validación del otro lado?
- [ ] ¿Quedaron marcadores `<<<<<<<` o código duplicado tras una resolución asistida por IA?
