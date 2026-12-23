# Remotos y flujos de trabajo

Referencia: https://codebase.elmerjacobo.dev/git/integracion/remotos-y-flujos/

## Buenas prácticas

- **Prefiere ramas cortas y PRs pequeños** (< 300-400 líneas de cambio lógico): se revisan mejor, tienen menos conflictos y reducen el riesgo por despliegue.
- **Usa `git fetch --prune` (o `fetch.prune = true`)**: elimina referencias locales a ramas ya borradas en el servidor tras fusionar PRs.
- **Nunca uses `git push --force` a secas**: usa siempre `--force-with-lease` combinado con `--force-if-includes` (puedes fijar `push.useForceIfIncludes = true` en tu configuración global).
- **Activa `push.autoSetupRemote = true`**: evita tener que recordar `-u origin <rama>` en el primer `git push` de cada rama nueva.
- **No uses GitFlow por inercia en un SaaS con despliegue continuo**: mantener `develop` y `main` separados añade fricción, merges repetitivos y retrasa la entrega de valor sin aportar beneficio cuando solo existe una versión en producción.

## Seguridad y rendimiento

- **Protección de ramas (`main`, `release/*`)**: exige Pull Request aprobado, checks de CI en verde y bloquea `force push` y borrado desde la configuración del repositorio remoto.
- **Por qué `--force-with-lease` solo no siempre basta**: si un editor o plugin ejecuta `git fetch` en segundo plano automáticamente, actualiza `origin/<rama>` sin que tú hayas integrado esos commits. Añadir `--force-if-includes` cierra ese hueco verificando que el commit remoto pasó realmente por tu historial local (`reflog`).
- Revisa siempre `git remote -v` antes de hacer `push` en proyectos con múltiples remotos (`origin`, `upstream`, `staging`) para no publicar código privado en el remoto equivocado.

## Checklist de revisión

- [ ] ¿La IA propone `git push -f` o `git push --force` en lugar de `--force-with-lease`?
- [ ] ¿Recomienda GitFlow complejo (`develop` + `release` + `hotfix`) para una aplicación web con un único entorno de producción?
- [ ] ¿Sugiere `git pull` directo sobre una rama sucia sin revisar `git status` ni usar `--ff-only` o `--rebase`?
- [ ] ¿Olvida `--prune` al sincronizar remotos, acumulando docenas de ramas `origin/*` inexistentes?
