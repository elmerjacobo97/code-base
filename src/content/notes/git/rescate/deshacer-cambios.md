---
title: 'Deshacer cambios: restore, reset y revert'
description: Cómo elegir entre git restore, git reset (--soft, --mixed, --hard) y git revert según si los cambios están en disco, staging, local o ya publicados.
level: fundamento
tags: [git, restore, reset, revert, undo]
updatedOn: 2026-12-18
order: 1
---

## Qué es

En Git no existe un único botón de "deshacer": el comando correcto depende de **dónde vive el cambio** (en el directorio de trabajo, en staging, en un commit local o ya publicado en una rama compartida). Usar la herramienta equivocada puede borrar trabajo sin guardar o reescribir el historial de todo el equipo.

## Cómo funciona

Piensa en un árbol de decisión directo según el estado del cambio:

```mermaid
flowchart TD
  A["¿Dónde está el cambio<br/>que quieres deshacer?"] --> B{"¿Ya está en un commit?"}
  B -- "No: solo en working tree" --> W["git restore &lt;archivo&gt;"]:::info
  B -- "No: en staging (git add)" --> S["git restore --staged &lt;archivo&gt;"]:::info
  B -- "Sí: commit" --> C{"¿Ya fue compartido<br/>en el remoto?"}
  C -- "No (solo local)" --> L["git reset --soft / --mixed / --hard"]:::err
  C -- "Sí (público / main)" --> P["git revert &lt;commit&gt;<br/>(crea commit inverso seguro)"]:::ok
```

Los tres modos de **`git reset`** controlan cuántas áreas retroceden al mover el puntero de la rama:

| Modo                  | Mueve `HEAD` / rama | Limpia Staging (index)                | Sobrescribe Working tree |
| --------------------- | ------------------- | ------------------------------------- | ------------------------ |
| `--soft`              | Sí                  | No (cambios siguen staged)            | No                       |
| `--mixed` _(defecto)_ | Sí                  | Sí (cambios quedan editados en disco) | No                       |
| `--hard`              | Sí                  | Sí                                    | **Sí (destructivo)**     |

En contraste, **`git revert`** nunca borra ni mueve el pasado: crea un **nuevo commit** que aplica exactamente el parche inverso, preservando la trazabilidad en ramas compartidas.

## Uso correcto

Cada operación en su capa correspondiente:

```shell
# 1. Discard unstaged edits in a tracked file (irreversible for those edits!)
git restore src/styles/global.css

# 2. Unstage a file without losing edits in disk
git restore --staged src/lib/auth.ts

# 3. Restore a file to how it looked in a specific commit
git restore --source=HEAD~2 -- src/config/site.ts

# 4. Undo the last local commit keeping changes staged (great to re-commit cleanly)
git reset --soft HEAD~1

# 5. Safely undo a commit already pushed to main
git revert a1b2c3d
```

## Ejemplo real

Revertir un **merge commit** ya desplegado en `main` que introdujo un fallo en producción. Como un merge tiene dos padres, debes indicar con `-m 1` cuál era la línea principal (`main`):

```shell
# Inspect parent order: parent 1 is usually main, parent 2 is the merged feature branch
git show --no-patch --format="%P" 7e4f91a

# Revert the merge commit relative to parent 1 (main)
git revert -m 1 7e4f91a
git push origin main
```

Y para borrar archivos **no rastreados** (_untracked_) que sobran en el directorio de trabajo, inspecciona primero con `--dry-run` (`-n`):

```shell
# Preview what would be deleted before actually removing anything
git clean -fdn

# Delete untracked files and directories only after verifying the preview
git clean -fd
```

## Buenas prácticas

- **En ramas compartidas, usa siempre `git revert`**: mantiene el historial apéndice-único y no rompe las copias locales de tus compañeros.
- **Antes de ejecutar `git reset --hard`, haz una copia o comprueba `git status`**: cualquier cambio **no comiteado** en el working tree se pierde de forma permanente (ni siquiera `reflog` guarda archivos que nunca se comitearon).
- **Usa `git reset --soft HEAD~N`** para compactar varios commits locales de trabajo rápido en uno o dos commits atómicos sin perder el código escrito.
- Recuerda el **efecto secundario al revertir un merge**: si luego quieres volver a fusionar la misma rama corregida, Git ya cree que sus commits antiguos están en `main`; tendrás que revertir el revert o crear commits nuevos en la rama.

## Errores comunes

```shell
# Bad: resetting a commit already pushed to main and force-pushing
git reset --hard HEAD~1
git push --force origin main

# Good: create an inverse commit that preserves history safely
git revert HEAD
git push origin main
```

```shell
# Bad: running git clean -fdx blindly deletes ignored .env files and local secrets
git clean -fdx

# Good: dry-run first and avoid -x unless you intentionally want to wipe ignored files
git clean -fdn
```

## Seguridad y rendimiento

- `git restore <archivo>`, `git reset --hard` y `git clean -fd` son de las pocas operaciones **verdaderamente destructivas** en Git porque borran cambios que aún no existen como objetos commit en `.git/objects`.
- Si necesitas descartar cambios temporales pero dudas de si los querrás después, usa `git stash push -u -m "backup before reset"` en lugar de `git reset --hard`.

## Al revisar código de IA

- [ ] ¿La IA propone `git reset --hard` para corregir un error cuando `git reset --soft` o `git revert` era lo adecuado?
- [ ] ¿Sugiere `git clean -fdx` sin avisar de que borra `.env`, `node_modules/` y archivos ignorados?
- [ ] ¿Olvida `-m 1` al revertir un commit de fusión (_merge commit_)?
- [ ] ¿Usa `git checkout -- <archivo>` en lugar del más claro y seguro `git restore <archivo>`?

## Referencias

- [Git Docs: git-restore](https://git-scm.com/docs/git-restore)
- [Git Docs: git-reset](https://git-scm.com/docs/git-reset)
- [Git Docs: git-revert](https://git-scm.com/docs/git-revert)
- [Git Docs: git-clean](https://git-scm.com/docs/git-clean)
