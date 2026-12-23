# Git Worktrees

Referencia: https://codebase.elmerjacobo.dev/git/avanzado/worktrees/

## Buenas prácticas

- **Usa carpetas hermanas (o un directorio contenedor dedicado)**: nunca crees un worktree _dentro_ de la carpeta del repositorio principal (salvo que esté explícitamente ignorado), porque contaminará `git status` y búsquedas del editor.
- **Nombra cada carpeta según su rama o tarea**: `../proyecto-fix-auth` o `../proyecto-pr-142` mantiene claro qué hace cada terminal.
- **Automatiza archivos ignorados**: archivos como `.env`, certificados locales o `node_modules/` no se copian automáticamente porque no están en Git. Un script pequeño de bootstrap (`pnpm setup` o `make worktree-init`) evita perder tiempo copiándolos a mano.
- **Borra siempre con `git worktree remove`**: si borraste la carpeta manualmente con `rm -rf`, ejecuta `git worktree prune` para limpiar las referencias huérfanas en `.git/worktrees/`.
- **Ideal para trabajo paralelo con agentes de IA**: asignar un worktree distinto a cada tarea paralela evita que editen los mismos archivos o pisen tu working tree.

## Seguridad y rendimiento

- **Puertos y bases de datos compartidas**: dos worktrees del mismo proyecto que arrancan el servidor local a la vez pueden colisionar en el mismo puerto (`3000`/`4321`) o escribir en la misma base de datos SQLite/Postgres local. Asigna puertos o bases separadas si corres ambos en paralelo.
- **Nunca ejecutes herramientas que reescriben todo el historial (`git filter-repo`) con múltiples worktrees abiertos**: al cambiar todos los hashes del repositorio, los demás worktrees quedarán rotos apuntando a commits inexistentes. Elimina todos los worktrees antes de reescribir historial.
- Si usas `pnpm`, su almacén global con enlaces duros hace que `pnpm install` en un nuevo worktree tarde pocos segundos y apenas consuma disco extra.

## Checklist de revisión

- [ ] ¿La IA intenta hacer `git worktree add` sobre una rama que ya está activa en otro worktree sin usar `-b` o `--detach`?
- [ ] ¿Crea el worktree dentro del directorio del repositorio actual sin estar en `.gitignore`?
- [ ] ¿Borra el directorio con `rm -rf` olvidando `git worktree remove` o `git worktree prune`?
- [ ] ¿Asume que `.env` o `node_modules/` ya existen automáticamente dentro del nuevo worktree?
