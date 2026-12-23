# Staging, commits atómicos y mensajes

Referencia: https://codebase.elmerjacobo.dev/git/fundamentos/staging-y-commits/

## Buenas prácticas

- **Un commit = una intención revisable y revertible**: separa formateo, refactors y cambios de comportamiento. Si un cambio rompe producción, `git revert` solo deshará ese cambio sin arrastrar trabajo ajeno.
- **Conventional Commits consistentes**: usa tipos claros (`feat`, `fix`, `refactor`, `docs`, `test`, `perf`, `chore`, `ci`) y añade `!` (`feat!:`) o el pie `BREAKING CHANGE:` cuando rompas compatibilidad.
- **Explica el por qué en el cuerpo**: el diff ya muestra _qué_ líneas cambiaron; el cuerpo del commit debe explicar la restricción, el bug o la decisión de negocio que motivó el cambio.
- Usa `git commit --amend` únicamente sobre commits que **aún no existen en el remoto compartido**, porque genera un nuevo hash.

## Seguridad y rendimiento

- **Nunca comitees secretos ni binarios pesados** (`.env`, certificados `.pem`, dumps `.sql`, vídeos): `.gitignore` evita accidentes, pero si un secreto llegó al historial remoto debes **rotar la credencial de inmediato**.
- Ignora archivos generados y cachés locales (`dist/`, `.astro/`, `coverage/`, `.DS_Store`): inflan el repositorio y generan conflictos inútiles en cada PR.
- Para ignorar archivos propios de tu entorno sin ensuciar el `.gitignore` del equipo, usa `.git/info/exclude` (solo este repo) o `core.excludesFile` (global).

## Checklist de revisión

- [ ] ¿La IA ejecutó `git add .` o `git add -A` metiendo archivos temporales, capturas o cambios ajenos a la tarea?
- [ ] ¿El mensaje del commit es genérico (`"update files"`, `"fix stuff"`) o enumera nombres de archivo en lugar de explicar el propósito?
- [ ] ¿Mezcló un refactor de estilo con un fix de lógica en el mismo commit, dificultando la revisión?
- [ ] ¿Añadió un archivo ya rastreado a `.gitignore` olvidando `git rm --cached`?
