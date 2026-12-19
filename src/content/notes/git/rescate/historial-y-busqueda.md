---
title: Inspección del historial y búsqueda
description: Consultas precisas con git log, rangos A..B frente a A...B, búsqueda pickaxe (-S y -G), git blame avanzado e ignorar commits de formateo.
level: intermedio
tags: [git, log, diff, blame, pickaxe, debugging]
updatedOn: 2026-12-18
order: 2
---

## Qué es

El historial de Git es una base de datos consultable. Saber filtrar con `git log`, rastrear cuándo apareció o desapareció una cadena con **pickaxe** (`-S`/`-G`) y leer el contexto real de una línea con `git blame` te permite entender código legacy y encontrar el origen de un bug en minutos en lugar de horas.

## Cómo funciona

En lugar de recorrer cientos de commits a ojo, combinas filtros estructurales (ramas, rutas, fechas, autores) con búsqueda sobre los parches (_diffs_) almacenados en el DAG:

```mermaid
flowchart TD
  A["Pregunta sobre el historial"] --> B{"¿Qué necesitas saber?"}
  B -- "Topología / commits pendientes" --> L["git log --oneline --graph<br/>origin/main..HEAD"]:::info
  B -- "Cuándo cambió una función o texto" --> P["git log -S / -G / -L<br/>(pickaxe y rango de líneas)"]:::ok
  B -- "Quién y por qué escribió esta línea" --> BL["git blame -w -C -C -C<br/>+ .git-blame-ignore-revs"]:::ok
```

Una diferencia clave que suele generar confusión es la sintaxis de **dos puntos (`..`) frente a tres puntos (`...`)**:

- En **`git log`**: `A..B` muestra commits alcanzables desde `B` que no están en `A` (lo nuevo en `B`); `A...B` muestra commits exclusivos de cualquiera de los dos lados (diferencia simétrica).
- En **`git diff`**: `A..B` compara las puntas exactas de `A` y `B` (incluyendo cambios de `A`); `A...B` compara `B` contra el **ancestro común** de `A` y `B` (exactamente lo que muestra un Pull Request).

## Uso correcto

Comandos esenciales de inspección diaria:

```shell
# Readable branch topology graph
git log --oneline --graph --decorate --all -n 20

# Commits on current branch not yet in origin/main
git log --oneline origin/main..HEAD

# Exact diff that a Pull Request against main will show (from merge-base)
git diff origin/main...HEAD

# Follow a file's history even across renames
git log --follow -p -- src/lib/navigation.ts
```

Buscar la historia de un símbolo, cadena o función concreta:

```shell
# Pickaxe (-S): commits that added or removed occurrences of an exact string
git log -S "force-with-lease" --oneline

# Regex search (-G): commits whose diff lines match a regular expression
git log -G "timeoutMs\s*=" -p

# Line-range evolution (-L): full history of a specific function in a file
git log -L :buildSidebar:src/lib/navigation.ts
```

## Ejemplo real

Rastrear la autoría real de una línea ignorando cambios de espacios, código movido entre archivos y commits masivos de formateo (Prettier / ESLint):

```shell
# Ignore whitespace (-w) and detect lines moved or copied across files (-C -C -C)
git blame -w -C -C -C -L 40,65 src/lib/seo.ts
```

Para que un commit gigante de formateo no arruine `git blame` para todo el equipo, crea `.git-blame-ignore-revs` en la raíz del repositorio:

```ini
# Run Prettier 3 across the entire repository
9f8e7d6c5b4a3210fedcba9876543210abcdef12
```

Y actívalo en el proyecto (GitHub y GitLab lo respetan automáticamente en su interfaz web):

```shell
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

## Buenas prácticas

- **Usa `--` para separar revisiones de rutas** (`git log main -- src/config/site.ts`): evita ambigüedades y funciona incluso si el archivo fue borrado.
- **Usa `git diff origin/main...HEAD`** (tres puntos) para previsualizar exactamente los cambios de tu Pull Request sin ver ruido de lo que avanzó `main`.
- **Combina `git log -S` con `-p`** para encontrar al instante en qué commit se eliminó una validación, un flag o una función que creías que existía.
- **Mantén `.git-blame-ignore-revs` actualizado** cada vez que apliques un reformateo masivo o una migración puramente sintáctica en todo el proyecto.

## Errores comunes

```shell
# Bad: using two dots in git diff mixes unrelated commits from main into your PR review
git diff origin/main..HEAD

# Good: three dots diff against the merge-base (matches GitHub/GitLab PR diff)
git diff origin/main...HEAD
```

```shell
# Bad: plain git blame stops at the last Prettier reformat commit instead of the real author
git blame src/lib/auth.ts

# Good: ignore whitespace, track moved code, and honor .git-blame-ignore-revs
git blame -w -C -C -C src/lib/auth.ts
```

## Seguridad y rendimiento

- En monorepositorios grandes, `git log -S` o `-G` sobre todo el historial puede ser lento: acótalo siempre por carpeta o rango de tiempo (`git log -S "token" --since="6 months ago" -- src/auth/`).
- Si buscas texto en el **estado actual** del repositorio, usa `git grep` en lugar de `grep -r`: respeta `.gitignore`, salta `.git/` y ejecuta búsquedas en paralelo en milisegundos.

## Al revisar código de IA

- [ ] ¿La IA confunde `git diff A..B` con `git diff A...B` al explicar cómo ver solo los cambios de una rama de PR?
- [ ] ¿Propone scripts complejos de shell sobre `git log` cuando existe `git log -S`, `-G` o `-L` nativo?
- [ ] ¿Ejecuta `git log <archivo>` tras un renombrado olvidando `--follow` y concluye erróneamente que el archivo es nuevo?

## Referencias

- [Git Docs: git-log](https://git-scm.com/docs/git-log)
- [Git Docs: git-diff](https://git-scm.com/docs/git-diff)
- [Git Docs: git-blame](https://git-scm.com/docs/git-blame)
- [Git Docs: gitrevisions (Rangos)](https://git-scm.com/docs/gitrevisions#_specifying_ranges)
