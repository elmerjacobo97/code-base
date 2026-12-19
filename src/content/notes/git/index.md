---
title: Git
description: Modelo interno, commits atómicos, ramas, integración, rescate del historial, worktrees y seguridad en Git moderno.
order: 0
---

**Git** es un sistema de control de versiones distribuido basado en un grafo acíclico dirigido (DAG) de instantáneas inmutables. Entender cómo almacena objetos y referencias te permite pasar de memorizar comandos a operar con precisión: crear historiales legibles, resolver conflictos sin miedo y recuperar trabajo en segundos.

> **Git moderno frente a hábitos heredados**
>
> Muchos tutoriales y respuestas de IA siguen recomendando `git checkout` para todo, `git filter-branch` (obsoleto) o configuraciones por defecto de hace una década. Esta sección usa comandos modernos (`git switch`, `git restore`, `git worktree`, `git filter-repo`), firma de commits con **SSH** y ajustes actuales de Git (`zdiff3`, `histogram`, `rerere`, `rebase.updateRefs` y motor de fusión **ORT**).

## Ruta recomendada

1. **Fundamentos**: modelo interno y las tres áreas → staging, commits atómicos y mensajes → ramas, `HEAD` y navegación moderna.
2. **Integración**: `merge` frente a `rebase` → rebase interactivo y conflictos → remotos y flujos de trabajo.
3. **Rescate y depuración**: deshacer cambios (`restore`, `reset`, `revert`) → inspección del historial y búsqueda → `reflog` y `bisect`.
4. **Productividad y seguridad**: `git worktree` → configuración moderna y hooks → seguridad, firma SSH y repositorios grandes.
