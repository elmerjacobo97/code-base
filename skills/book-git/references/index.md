# Eskala Book — Índice de reglas de Git

> Generado automáticamente desde `src/content/notes/git/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Deshacer cambios: restore, reset y revert](rules/deshacer-cambios.md): Cómo elegir entre git restore, git reset (--soft, --mixed, --hard) y git revert según si los cambios están en disco, staging, local o ya publicados.
- [Git Worktrees](rules/worktrees.md): Trabajar en múltiples ramas simultáneamente desde un único repositorio sin usar stash ni clonar de nuevo, con convenciones de carpetas y limpieza.
- [Merge frente a Rebase](rules/merge-y-rebase.md): Fast-forward, 3-way merge, squash merge, rebase lineal, la regla de oro de ramas compartidas y updateRefs para ramas apiladas.
- [Modelo interno y las tres áreas](rules/modelo-interno.md): Cómo almacena Git blobs, trees, commits y referencias en .git, y cómo fluyen los cambios entre working tree, staging e historial.
- [Configuración moderna y Git hooks](rules/configuracion-y-hooks.md): Un ~/.gitconfig moderno (zdiff3, histogram, rerere, autoSetupRemote, updateRefs), identidades con includeIf y hooks compartidos seguros.
- [Inspección del historial y búsqueda](rules/historial-y-busqueda.md): Consultas precisas con git log, rangos A..B frente a A...B, búsqueda pickaxe (-S y -G), git blame avanzado e ignorar commits de formateo.
- [Rebase interactivo y conflictos](rules/rebase-interactivo-y-conflictos.md): Reescribir commits locales con rebase -i y --autosquash, resolver conflictos con zdiff3, automatizar con rerere y copiar commits con cherry-pick.
- [Staging, commits atómicos y mensajes](rules/staging-y-commits.md): Selección granular con git add -p, Conventional Commits, .gitignore y .gitattributes para mantener un historial legible y seguro.
- [Ramas, HEAD y navegación moderna](rules/ramas-y-navegacion.md): Cómo funcionan las ramas y detached HEAD, cambiar con git switch, guardar trabajo temporal con stash y etiquetar versiones con tags.
- [Remotos y flujos de trabajo](rules/remotos-y-flujos.md): Fetch frente a pull, ramas de seguimiento, push seguro con --force-with-lease y comparación entre Trunk-Based Development, GitHub Flow y GitFlow.
- [Rescate con reflog y depuración con bisect](rules/reflog-y-bisect.md): Recuperar commits, ramas borradas o rebases fallidos con git reflog y aislar regresiones en O(log n) con git bisect y git bisect run.
- [Seguridad, firma SSH y repositorios grandes](rules/seguridad-y-repos-grandes.md): Firma criptográfica de commits con SSH y allowed_signers, respuesta ante secretos filtrados con git filter-repo, clones parciales y mantenimiento.
