# Deshacer cambios: restore, reset y revert

Referencia: https://codebase.elmerjacobo.dev/git/rescate/deshacer-cambios/

## Buenas prácticas

- **En ramas compartidas, usa siempre `git revert`**: mantiene el historial apéndice-único y no rompe las copias locales de tus compañeros.
- **Antes de ejecutar `git reset --hard`, haz una copia o comprueba `git status`**: cualquier cambio **no comiteado** en el working tree se pierde de forma permanente (ni siquiera `reflog` guarda archivos que nunca se comitearon).
- **Usa `git reset --soft HEAD~N`** para compactar varios commits locales de trabajo rápido en uno o dos commits atómicos sin perder el código escrito.
- Recuerda el **efecto secundario al revertir un merge**: si luego quieres volver a fusionar la misma rama corregida, Git ya cree que sus commits antiguos están en `main`; tendrás que revertir el revert o crear commits nuevos en la rama.

## Seguridad y rendimiento

- `git restore <archivo>`, `git reset --hard` y `git clean -fd` son de las pocas operaciones **verdaderamente destructivas** en Git porque borran cambios que aún no existen como objetos commit en `.git/objects`.
- Si necesitas descartar cambios temporales pero dudas de si los querrás después, usa `git stash push -u -m "backup before reset"` en lugar de `git reset --hard`.

## Checklist de revisión

- [ ] ¿La IA propone `git reset --hard` para corregir un error cuando `git reset --soft` o `git revert` era lo adecuado?
- [ ] ¿Sugiere `git clean -fdx` sin avisar de que borra `.env`, `node_modules/` y archivos ignorados?
- [ ] ¿Olvida `-m 1` al revertir un commit de fusión (_merge commit_)?
- [ ] ¿Usa `git checkout -- <archivo>` en lugar del más claro y seguro `git restore <archivo>`?
