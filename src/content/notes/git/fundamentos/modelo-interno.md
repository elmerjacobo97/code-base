---
title: Modelo interno y las tres áreas
description: Cómo almacena Git blobs, trees, commits y referencias en .git, y cómo fluyen los cambios entre working tree, staging e historial.
level: fundamento
tags: [git, internals, dag, staging, head]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Git no guarda una lista de diferencias archivo por archivo como los sistemas antiguos: es una **base de datos direccionada por contenido** (_content-addressable filesystem_) que almacena **instantáneas completas** del proyecto en un grafo acíclico dirigido (DAG). Los archivos sin cambios entre commits simplemente reutilizan la misma referencia al objeto anterior.

## Cómo funciona

En cualquier momento tu repositorio vive en **tres áreas**: el **working tree** (archivos en disco), el **index o staging area** (borrador binario del próximo commit en `.git/index`) y la **base de datos de objetos** (`.git/objects`).

```mermaid
flowchart TD
  W["Working tree<br/>archivos editados en disco"] -- "git add" --> S["Staging area (.git/index)<br/>instantánea preparada"]:::info
  S -- "git commit" --> O["Objetos en .git/objects<br/>blob · tree · commit"]:::ok
  O -- "puntero de rama avanza" --> H["HEAD → refs/heads/main"]
```

Dentro de `.git/objects`, cada objeto se identifica por el hash criptográfico de su contenido (SHA-1 por defecto, con soporte para SHA-256) y pertenece a uno de cuatro tipos:

- **Blob**: el contenido puro de un archivo (sin nombre ni permisos). Si dos archivos tienen el mismo texto, comparten el mismo blob.
- **Tree**: equivale a un directorio; asocia nombres y permisos con hashes de blobs y otros trees.
- **Commit**: apunta a un `tree` raíz, cero o más commits padre, autor, committer, fecha y mensaje. Cambiar una sola coma cambia el hash del commit y el de todos sus descendientes.
- **Tag anotado**: objeto independiente que apunta a un commit con autor, fecha, mensaje y firma opcional.

Una **rama** no copia archivos ni historial: es un archivo de texto con un único hash (41 bytes en `.git/refs/heads/<rama>`). **`HEAD`** es una referencia simbólica (`.git/HEAD`) que apunta a la rama activa.

## Uso correcto

Inspecciona el estado entre las tres áreas antes de cualquier operación importante:

```shell
# Compact view: left column = staged (index), right column = working tree
git status --short --branch

# Changes in working tree not yet staged
git diff

# Changes already staged that will enter the next commit
git diff --staged

# Inspect a commit's metadata and diff
git show HEAD --stat
```

## Ejemplo real

Ver los objetos reales que Git crea bajo el capó (útil para depurar corrupción, entender tamaños de repositorio o confirmar qué apunta a qué):

```shell
# Print the type and content of the latest commit object
git cat-file -t HEAD
git cat-file -p HEAD

# List the tree (files and blob hashes) recorded in HEAD
git ls-tree HEAD

# See where HEAD and local branches actually point
cat .git/HEAD
git show-ref --heads
```

## Buenas prácticas

- Piensa siempre en términos de **punteros moviéndose sobre un grafo inmutable**: `commit` crea un nodo nuevo y mueve la rama actual; `switch` mueve `HEAD`; `reset` mueve la rama a otro hash.
- Comprueba `git status -sb` antes de hacer `merge`, `rebase` o `pull` para no mezclar cambios sin guardar con operaciones de historial.
- Confía en que un commit ya creado **no se borra de inmediato** aunque muevas una rama: mientras siga en `.git/objects`, es recuperable mediante `reflog` hasta que expire la recolección de basura (`git gc`).

## Errores comunes

```shell
# Bad: running git diff expecting to see changes you already staged
git add src/auth.ts
git diff

# Good: pass --staged (or --cached) to inspect what is about to be committed
git add src/auth.ts
git diff --staged
```

```shell
# Bad: thinking a branch duplicates the repository files or commits
cp -r my-repo my-repo-experiment

# Good: branches are cheap 41-byte pointers; create one in milliseconds
git switch -c experiment/cache-layer
```

## Seguridad y rendimiento

- **Inmutabilidad por hash**: como cada commit incluye el hash de su `tree` y de sus padres, nadie puede alterar un commit antiguo sin cambiar toda la cadena posterior.
- **Packfiles**: cuando acumulas muchos objetos sueltos, Git los comprime en archivos `.pack` usando compresión delta entre blobs similares; por eso guardar instantáneas completas ocupa muy poco espacio.
- Nunca edites manualmente archivos dentro de `.git/objects` ni sincronices un repositorio `.git` vivo con carpetas como Dropbox, OneDrive o iCloud: corrompen `.git/index` y las referencias.

## Al revisar código de IA

- [ ] ¿La IA afirma que Git guarda solo diffs entre commits o que crear ramas duplica archivos en disco?
- [ ] ¿Sugiere comandos que tocan archivos internos dentro de `.git/` en lugar de usar subcomandos oficiales (`git rev-parse`, `git update-ref`, `git symbolic-ref`)?
- [ ] ¿Recomienda usar `git diff` sin `--staged` para verificar lo que entrará en el commit?

## Referencias

- [Pro Git: Los entresijos de Git (Objetos)](https://git-scm.com/book/es/v2/Los-entresijos-internos-de-Git-Los-objetos-Git)
- [Git Docs: git-cat-file](https://git-scm.com/docs/git-cat-file)
- [Git Docs: git-status](https://git-scm.com/docs/git-status)
