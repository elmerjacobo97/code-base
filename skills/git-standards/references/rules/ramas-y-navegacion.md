# Ramas, HEAD y navegación moderna

Referencia: https://codebase.elmerjacobo.dev/git/fundamentos/ramas-y-navegacion/

## Buenas prácticas

- **Usa `git switch` para ramas y `git restore` para archivos**: reduce errores fatales cuando una rama y un archivo se llaman parecido.
- **Nombra ramas con prefijo semántico y minúsculas**: `feat/oauth-pkce`, `fix/sidebar-scroll`, `chore/upgrade-astro`. Evita nombres vagos como `test`, `fix2` o `dev-final`.
- **Prefiere tags anotados (`-a`) para releases**: los tags ligeros (sin `-a`) solo son punteros sin metadatos y comandos como `git describe` los ignoran por defecto.
- **No uses `git stash` como almacén a largo plazo**: un stash olvidado durante semanas pierde contexto y genera conflictos al aplicarlo. Si el trabajo durará más de un día, crea una rama temporal.

## Seguridad y rendimiento

- Borra ramas locales y remotas ya integradas (`git fetch --prune` + `git branch -d`): cientos de ramas obsoletas ralentizan el autocompletado y ensucian el grafo del equipo.
- `git stash pop` borra el stash en cuanto aplica limpiamente, pero si hay conflictos lo conserva; usar `apply` y luego `drop` tras verificar evita sorpresas si algo falla a mitad de camino.
- Activa reglas de protección de ramas (_branch protection_) en `main` en GitHub/GitLab para impedir borrados o `push --force` accidentales.

## Checklist de revisión

- [ ] ¿La IA propone `git checkout -b` o `git checkout -- <archivo>` en lugar de los comandos modernos `git switch -c` y `git restore`?
- [ ] ¿Sugiere `git branch -D` por defecto cuando `-d` habría advertido de commits sin fusionar?
- [ ] ¿Usa `git stash` sin `-u` cuando acabas de crear archivos nuevos que quedarían sin guardar?
- [ ] ¿Recomienda `git push --tags` indiscriminadamente en lugar de publicar la etiqueta exacta de la release?
