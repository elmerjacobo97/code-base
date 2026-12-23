# Inspección del historial y búsqueda

Referencia: https://codebase.elmerjacobo.dev/git/rescate/historial-y-busqueda/

## Buenas prácticas

- **Usa `--` para separar revisiones de rutas** (`git log main -- src/config/site.ts`): evita ambigüedades y funciona incluso si el archivo fue borrado.
- **Usa `git diff origin/main...HEAD`** (tres puntos) para previsualizar exactamente los cambios de tu Pull Request sin ver ruido de lo que avanzó `main`.
- **Combina `git log -S` con `-p`** para encontrar al instante en qué commit se eliminó una validación, un flag o una función que creías que existía.
- **Mantén `.git-blame-ignore-revs` actualizado** cada vez que apliques un reformateo masivo o una migración puramente sintáctica en todo el proyecto.

## Seguridad y rendimiento

- En monorepositorios grandes, `git log -S` o `-G` sobre todo el historial puede ser lento: acótalo siempre por carpeta o rango de tiempo (`git log -S "token" --since="6 months ago" -- src/auth/`).
- Si buscas texto en el **estado actual** del repositorio, usa `git grep` en lugar de `grep -r`: respeta `.gitignore`, salta `.git/` y ejecuta búsquedas en paralelo en milisegundos.

## Checklist de revisión

- [ ] ¿La IA confunde `git diff A..B` con `git diff A...B` al explicar cómo ver solo los cambios de una rama de PR?
- [ ] ¿Propone scripts complejos de shell sobre `git log` cuando existe `git log -S`, `-G` o `-L` nativo?
- [ ] ¿Ejecuta `git log <archivo>` tras un renombrado olvidando `--follow` y concluye erróneamente que el archivo es nuevo?
