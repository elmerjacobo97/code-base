---
title: Seguridad, firma SSH y repositorios grandes
description: Firma criptográfica de commits con SSH y allowed_signers, respuesta ante secretos filtrados con git filter-repo, clones parciales y mantenimiento.
level: avanzado
tags: [git, security, ssh-signing, filter-repo, lfs, performance]
updatedOn: 2026-12-18
order: 3
---

## Qué es

En entornos profesionales, Git no solo gestiona texto: garantiza la **autenticidad del autor** (mediante firma criptográfica con claves SSH), protege el historial frente a **fugas de credenciales** y escala a repositorios de miles de archivos o décadas de historia usando **clones parciales**, **sparse-checkout** y **mantenimiento en segundo plano**.

## Cómo funciona

Por defecto, `user.name` y `user.email` en un commit son texto plano sin verificación: cualquiera puede crear un commit haciéndose pasar por otra persona. Desde Git 2.34+, puedes firmar cada commit y tag usando tu **clave SSH Ed25519** (sin el mantenimiento complejo de GPG) y verificar firmas localmente mediante un archivo **`allowed_signers`**.

Si un secreto (API key, token, clave privada) se sube al historial por accidente, el protocolo correcto **nunca empieza por reescribir Git**, sino por invalidar el secreto:

```mermaid
flowchart TD
  A["Secreto subido a Git"] --> B["1. Rotar y revocar la credencial<br/>(asúmela comprometida ya)"]:::err
  B --> C["2. Limpiar historial en clon fresco<br/>con git filter-repo"]:::info
  C --> D["3. Force push + limpiar caché/PRs<br/>y que el equipo vuelva a clonar"]:::ok
```

## Uso correcto

Configurar firma automática de commits y tags con **SSH** y verificación local con `allowed_signers`:

```shell
# Use SSH keys instead of GPG to sign commits and tags
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true

# Configure local signature verification
git config --global gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers
```

Registrar tu correo y clave pública en `~/.ssh/allowed_signers` (puedes añadir las claves públicas de todo el equipo):

```text
elmer@example.com namespaces="git" ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI...
```

Comprobar que las firmas se verifican localmente:

```shell
git log --show-signature -n 3
```

## Ejemplo real

Purgar un archivo con secretos (por ejemplo `.env.production`) de todo el historial con **`git filter-repo`** (reemplazo oficial del obsoleto `git filter-branch`) sobre un clon fresco y aislado:

```shell
# 1. Rotate all exposed credentials BEFORE touching Git history!

# 2. Clone a fresh mirror in an isolated directory (never run over active worktrees)
git clone --mirror git@github.com:org/app.git app-clean.git
cd app-clean.git

# 3. Remove the file from every commit in history
git filter-repo --invert-paths --path .env.production

# Or replace leaked token strings across history via expressions file
# git filter-repo --replace-text ../secrets-to-scrub.txt

# 4. Push rewritten refs and tags (requires temporarily relaxing branch protection)
git push --force --all
git push --force --tags
```

Trabajar con un **monorepo gigante** descargando solo los metadatos y los directorios que realmente necesitas:

```shell
# Blobless partial clone: fetches commit graph + trees now, blobs on demand
git clone --filter=blob:none --sparse git@github.com:org/monorepo.git
cd monorepo

# Materialize only the packages you work on
git sparse-checkout set packages/web packages/shared

# Enable automatic background maintenance (commit-graph, prefetch, gc, worktree-prune)
git maintenance start
```

## Buenas prácticas

- **Asume cualquier secreto pusheado como comprometido al instante**: bots escanean repositorios públicos en segundos, y los remotos conservan commits huérfanos en caché, PRs cerrados y forks incluso después de un force-push. **Rota primero, limpia el historial después**.
- **Usa claves SSH separadas o registra la clave de firma en GitHub/GitLab como _Signing Key_** (distinta del rol _Authentication Key_) para que aparezca el distintivo _Verified_.
- **Usa `git filter-repo` en lugar de `git filter-branch`**: el propio manual oficial de Git advierte contra `filter-branch` porque es lento, frágil y deja referencias de respaldo fáciles de filtrar.
- **Para binarios grandes inevitables (modelos, diseño, audio)** usa **Git LFS** o almacenamiento externo (S3/R2): nunca metas archivos de decenas de megabytes directamente en `.git/objects`.
- **En CI/CD usa clones superficiales (`--depth=1`)**, pero en desarrollo diario prefiere **blobless clones (`--filter=blob:none`)**: mantienen intacto `git log` y `git blame` sin descargar gigabytes de blobs antiguos.

## Errores comunes

```shell
# Bad: deleting a leaked .env in a new commit leaves the secret readable forever in git log
git rm .env
git commit -m "remove .env"
git push

# Good: revoke/rotate the leaked keys immediately, ignore .env, and scrub with git filter-repo
```

```shell
# Bad: using deprecated git filter-branch or running filter-repo inside a repo with open worktrees
git filter-branch --force --index-filter "git rm --cached --ignore-unmatch secrets.json" HEAD

# Good: use git filter-repo on a fresh mirror clone and have teammates re-clone cleanly
git filter-repo --invert-paths --path secrets.json
```

## Seguridad y rendimiento

- **Prevención proactiva de secretos**: combina reglas de _push protection_ en GitHub/GitLab con escáneres locales como **gitleaks** o **trufflehog** en un hook `pre-commit` y en CI.
- **Riesgo de `git push --force` tras `filter-repo`**: cualquier compañero que haga `git pull` en vez de re-clonar o hacer `reset --hard origin/main` volverá a introducir los commits antiguos (con los secretos incluidos) al hacer merge. Coordina siempre la ventana de reescritura.
- **`git maintenance start`** programa tareas ligeras del sistema (cron / launchd) que mantienen actualizado el `commit-graph`, pre-descargan remotos y optimizan packfiles; en Git 2.50+ incluye también limpieza de `worktree-prune`, `rerere-gc` y `reflog-expire`.

## Al revisar código de IA

- [ ] ¿La IA sugiere `git rm .env && git commit` como solución suficiente ante una clave filtrada, sin ordenar rotar la credencial?
- [ ] ¿Propone el comando obsoleto `git filter-branch` en lugar de `git filter-repo`?
- [ ] ¿Recomienda configurar GPG completo cuando la firma con claves **SSH** (`gpg.format = ssh`) es nativa y mucho más simple?
- [ ] ¿Sugiere `git clone --depth=1` para un entorno de desarrollo donde el usuario necesitará `git log`, `blame` o `bisect` (en lugar de `--filter=blob:none`)?

## Referencias

- [Git Docs: Signing Your Work (SSH)](https://git-scm.com/docs/git-config#Documentation/git-config.txt-gpgformat)
- [git-filter-repo (Reemplazo oficial de filter-branch)](https://github.com/newren/git-filter-repo)
- [Git Docs: git-sparse-checkout](https://git-scm.com/docs/git-sparse-checkout)
- [Git Docs: git-maintenance](https://git-scm.com/docs/git-maintenance)
- [GitHub Blog: Get up to speed with partial clone and shallow clone](https://github.blog/open-source/git/get-up-to-speed-with-partial-clone-and-shallow-clone/)
