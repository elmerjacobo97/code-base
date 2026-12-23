# Seguridad, firma SSH y repositorios grandes

Referencia: https://codebase.elmerjacobo.dev/git/avanzado/seguridad-y-repos-grandes/

## Buenas prácticas

- **Asume cualquier secreto pusheado como comprometido al instante**: bots escanean repositorios públicos en segundos, y los remotos conservan commits huérfanos en caché, PRs cerrados y forks incluso después de un force-push. **Rota primero, limpia el historial después**.
- **Usa claves SSH separadas o registra la clave de firma en GitHub/GitLab como _Signing Key_** (distinta del rol _Authentication Key_) para que aparezca el distintivo _Verified_.
- **Usa `git filter-repo` en lugar de `git filter-branch`**: el propio manual oficial de Git advierte contra `filter-branch` porque es lento, frágil y deja referencias de respaldo fáciles de filtrar.
- **Para binarios grandes inevitables (modelos, diseño, audio)** usa **Git LFS** o almacenamiento externo (S3/R2): nunca metas archivos de decenas de megabytes directamente en `.git/objects`.
- **En CI/CD usa clones superficiales (`--depth=1`)**, pero en desarrollo diario prefiere **blobless clones (`--filter=blob:none`)**: mantienen intacto `git log` y `git blame` sin descargar gigabytes de blobs antiguos.

## Seguridad y rendimiento

- **Prevención proactiva de secretos**: combina reglas de _push protection_ en GitHub/GitLab con escáneres locales como **gitleaks** o **trufflehog** en un hook `pre-commit` y en CI.
- **Riesgo de `git push --force` tras `filter-repo`**: cualquier compañero que haga `git pull` en vez de re-clonar o hacer `reset --hard origin/main` volverá a introducir los commits antiguos (con los secretos incluidos) al hacer merge. Coordina siempre la ventana de reescritura.
- **`git maintenance start`** programa tareas ligeras del sistema (cron / launchd) que mantienen actualizado el `commit-graph`, pre-descargan remotos y optimizan packfiles; en Git 2.50+ incluye también limpieza de `worktree-prune`, `rerere-gc` y `reflog-expire`.

## Checklist de revisión

- [ ] ¿La IA sugiere `git rm .env && git commit` como solución suficiente ante una clave filtrada, sin ordenar rotar la credencial?
- [ ] ¿Propone el comando obsoleto `git filter-branch` en lugar de `git filter-repo`?
- [ ] ¿Recomienda configurar GPG completo cuando la firma con claves **SSH** (`gpg.format = ssh`) es nativa y mucho más simple?
- [ ] ¿Sugiere `git clone --depth=1` para un entorno de desarrollo donde el usuario necesitará `git log`, `blame` o `bisect` (en lugar de `--filter=blob:none`)?
