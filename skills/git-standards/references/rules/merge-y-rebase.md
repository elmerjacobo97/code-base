# Merge frente a Rebase

Referencia: https://codebase.elmerjacobo.dev/git/integracion/merge-y-rebase/

## Buenas prácticas

- **La Regla de Oro del rebase**: nunca hagas `rebase` sobre commits que ya existen en una rama compartida (`main`, `develop` o una rama en la que trabaja otra persona). Reescribir hashes públicos obliga a todo el equipo a resolver historial duplicado.
- **Activa `rebase.autoStash = true` y `rebase.updateRefs = true`**: el primero guarda y restaura cambios locales automáticamente durante el rebase; el segundo evita dejar ramas apiladas huérfanas.
- **Squash merge en Pull Requests**: útil cuando la rama tiene commits de exploración (`wip`, ajustes de revisión) y quieres que `main` tenga un único commit limpio por PR. A cambio, pierdes el detalle de commits intermedios al usar `git bisect`.
- Si un rebase se complica demasiado, abórtalo limpiamente con `git rebase --abort`: volverás al estado exacto anterior.

## Seguridad y rendimiento

- Tras rebasar tu rama propia ya subida a un PR, actualiza el remoto con `git push --force-with-lease --force-if-includes` en lugar de `--force` a ciegas: falla si alguien (o un bot de CI) subió commits que aún no has descargado.
- Un rebase sobre una rama muy larga (decenas de commits que tocan los mismos archivos) puede obligarte a resolver el mismo conflicto varias veces: en esos casos, un `merge` único o habilitar `git rerere` ahorra trabajo y errores.

## Checklist de revisión

- [ ] ¿La IA sugiere hacer `git rebase` sobre `main` o sobre una rama compartida con el equipo?
- [ ] ¿Recomienda `git push --force` tras un rebase en lugar de `--force-with-lease`?
- [ ] ¿Propone crear un _squash_ sin advertir que destruye commits atómicos útiles para `git bisect` si el PR era grande?
- [ ] ¿Sugiere `git rebase -s recursive` cuando el motor moderno (y único desde Git 2.50) es `ort`?
