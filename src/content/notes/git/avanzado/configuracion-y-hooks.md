---
title: Configuración moderna y Git hooks
description: Un ~/.gitconfig moderno (zdiff3, histogram, rerere, autoSetupRemote, updateRefs), identidades con includeIf y hooks compartidos seguros.
level: intermedio
tags: [git, gitconfig, hooks, includeIf, automation]
updatedOn: 2026-12-18
order: 2
---

## Qué es

Gran parte de la fricción diaria con Git proviene de sus valores por defecto conservadores de hace más de 15 años. Un **`~/.gitconfig` moderno** activa mejores algoritmos de diff y conflicto, automatiza tareas repetitivas y separa identidades por carpeta, mientras que los **Git hooks** ejecutan validaciones automáticas (lint, formato, detección de secretos) en eventos clave como `pre-commit` o `pre-push`.

## Cómo funciona

Git resuelve la configuración en cascada de menor a mayor precedencia, donde el nivel más cercano al repositorio gana:

```mermaid
flowchart TD
  S["System<br/>/etc/gitconfig"] --> G["Global<br/>~/.gitconfig"]
  G --> I["Condicional<br/>includeIf (gitdir / onbranch)"]:::info
  I --> L["Local del repo<br/>.git/config"]:::ok
  L --> CLI["Flag puntual en CLI<br/>git -c clave=valor ..."]:::ok
```

Con **`[includeIf "gitdir:..."]`**, Git carga automáticamente un nombre, correo y clave de firma distinta según la carpeta donde viva el repositorio (por ejemplo, `~/work/` frente a `~/personal/`).

Por su parte, los **hooks** son scripts ejecutables que Git dispara en puntos del ciclo de vida (`pre-commit`, `commit-msg`, `pre-push`). Como `.git/hooks/` **no se versiona ni se clona**, los equipos comparten hooks versionados en una carpeta del repo (por ejemplo `.githooks/`) apuntando `core.hooksPath` o usando gestores ligeros como **Lefthook** o **Husky**.

## Uso correcto

Un `~/.gitconfig` moderno, limpio y probado para Git 2.40+:

```ini
[user]
	name = Elmer Jacobo
	email = personal@example.com

[init]
	defaultBranch = main

[branch]
	sort = -committerdate

[tag]
	sort = version:refname

[diff]
	algorithm = histogram
	colorMoved = plain
	mnemonicPrefix = true
	renames = true

[merge]
	conflictStyle = zdiff3

[pull]
	rebase = true

[push]
	autoSetupRemote = true
	followTags = true
	useForceIfIncludes = true

[fetch]
	prune = true
	pruneTags = true

[rebase]
	autoStash = true
	autoSquash = true
	updateRefs = true

[rerere]
	enabled = true
	autoUpdate = true

[commit]
	verbose = true

[help]
	autocorrect = prompt

# Override identity automatically for work repositories
[includeIf "gitdir:~/work/"]
	path = ~/.gitconfig-work
```

Archivo complementario `~/.gitconfig-work`:

```ini
[user]
	name = Elmer Jacobo
	email = elmer@company.com
	signingkey = ~/.ssh/id_ed25519_work.pub
```

## Ejemplo real

Compartir hooks nativos sin dependencias externas usando `.githooks/` en el repositorio:

```shell
# Enable the tracked hooks directory for this repository
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit .githooks/commit-msg
```

Un `.githooks/pre-commit` rápido que solo comprueba los archivos en staging (en lugar de todo el proyecto):

```shell
#!/usr/bin/env sh
set -eu

# Check for leftover merge conflict markers or whitespace errors in staged changes
git diff --cached --check

# Run formatter/linter only on staged TypeScript/Astro files
STAGED=$(git diff --cached --name-only --diff-filter=ACMR -- '*.ts' '*.astro')
if [ -n "$STAGED" ]; then
  pnpm exec prettier --check $STAGED
fi
```

Para comprobar desde dónde salió cualquier ajuste activo en un repositorio:

```shell
git config --list --show-origin --show-scope
```

## Buenas prácticas

- **`diff.algorithm = histogram`**: genera diffs notablemente más legibles al mover bloques de código o refactorizar funciones que el antiguo Myers.
- **`commit.verbose = true`**: muestra el diff completo (comentado) dentro del editor al escribir el mensaje de commit para que detectes errores antes de confirmar.
- **Mantén `pre-commit` por debajo de 2-3 segundos**: si tarda 30 segundos en correr la suite entera de tests, la gente acabará abusando de `--no-verify`. Deja los checks rápidos (formato, lint en archivos staged, detección de secretos) en `pre-commit` y los tests pesados en `pre-push` y CI.
- **No confíes en hooks locales como única barrera de seguridad**: cualquier usuario (o script) puede saltarlos con `git commit --no-verify`. Replica siempre las reglas críticas en CI.

## Errores comunes

```ini
# Bad: forgetting the trailing slash in includeIf gitdir (never matches subfolders)
[includeIf "gitdir:~/work"]
	path = ~/.gitconfig-work

# Good: always end gitdir paths with "/" so every repo underneath matches
[includeIf "gitdir:~/work/"]
	path = ~/.gitconfig-work
```

```shell
# Bad: running hooks over the whole working tree, including unstaged edits
pnpm exec eslint .

# Good: inspect only staged files (or use lint-staged / lefthook with {staged_files})
git diff --cached --name-only --diff-filter=ACMR
```

## Seguridad y rendimiento

- **Riesgo de ejecución arbitraria al clonar**: nunca ejecutes ciegamente `git config core.hooksPath ...` ni scripts de instalación en repositorios desconocidos sin leer primero el contenido de los hooks.
- **Revisa `git config --show-origin`** si un commit aparece con un correo personal en un repositorio de empresa o falla la firma SSH: suele deberse a una barra faltante en `includeIf` o a una clave sobreescrita en `.git/config`.
- Desde Git 2.46 puedes usar subcomandos modernos explícitos (`git config get user.email`, `git config set --global init.defaultBranch main`) además de los flags clásicos.

## Al revisar código de IA

- [ ] ¿La IA propone `git commit --no-verify` (`-n`) para "pasar rápido" un error de lint o test en lugar de corregir la causa?
- [ ] ¿Omite la barra final `/` en `[includeIf "gitdir:~/work/"]`, provocando que la regla nunca se active?
- [ ] ¿Coloca tests lentos o builds completos dentro de `pre-commit` en vez de limitarlos a archivos en staging o a CI?
- [ ] ¿Recomienda `help.autocorrect = 1` sin avisar que en Git 2.49+ ejecuta comandos corregidos al instante sin pausa? Es más seguro `prompt`.

## Referencias

- [Git Docs: git-config](https://git-scm.com/docs/git-config)
- [Git Docs: githooks](https://git-scm.com/docs/githooks)
- [How Core Git Developers Configure Git](https://blog.gitbutler.com/how-git-core-devs-configure-git/)
