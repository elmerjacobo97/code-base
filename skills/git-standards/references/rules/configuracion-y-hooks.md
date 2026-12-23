# Configuración moderna y Git hooks

Referencia: https://codebase.elmerjacobo.dev/git/avanzado/configuracion-y-hooks/

## Buenas prácticas

- **`diff.algorithm = histogram`**: genera diffs notablemente más legibles al mover bloques de código o refactorizar funciones que el antiguo Myers.
- **`commit.verbose = true`**: muestra el diff completo (comentado) dentro del editor al escribir el mensaje de commit para que detectes errores antes de confirmar.
- **Mantén `pre-commit` por debajo de 2-3 segundos**: si tarda 30 segundos en correr la suite entera de tests, la gente acabará abusando de `--no-verify`. Deja los checks rápidos (formato, lint en archivos staged, detección de secretos) en `pre-commit` y los tests pesados en `pre-push` y CI.
- **No confíes en hooks locales como única barrera de seguridad**: cualquier usuario (o script) puede saltarlos con `git commit --no-verify`. Replica siempre las reglas críticas en CI.

## Seguridad y rendimiento

- **Riesgo de ejecución arbitraria al clonar**: nunca ejecutes ciegamente `git config core.hooksPath ...` ni scripts de instalación en repositorios desconocidos sin leer primero el contenido de los hooks.
- **Revisa `git config --show-origin`** si un commit aparece con un correo personal en un repositorio de empresa o falla la firma SSH: suele deberse a una barra faltante en `includeIf` o a una clave sobreescrita en `.git/config`.
- Desde Git 2.46 puedes usar subcomandos modernos explícitos (`git config get user.email`, `git config set --global init.defaultBranch main`) además de los flags clásicos.

## Checklist de revisión

- [ ] ¿La IA propone `git commit --no-verify` (`-n`) para "pasar rápido" un error de lint o test en lugar de corregir la causa?
- [ ] ¿Omite la barra final `/` en `[includeIf "gitdir:~/work/"]`, provocando que la regla nunca se active?
- [ ] ¿Coloca tests lentos o builds completos dentro de `pre-commit` en vez de limitarlos a archivos en staging o a CI?
- [ ] ¿Recomienda `help.autocorrect = 1` sin avisar que en Git 2.49+ ejecuta comandos corregidos al instante sin pausa? Es más seguro `prompt`.
