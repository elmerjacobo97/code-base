# UX para usuarios no técnicos

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/diseno/ux-para-usuarios-no-tecnicos/

## Buenas prácticas

- **Lenguaje claro**: palabras comunes, frases cortas, una idea por frase, lo importante primero; explica el vocabulario técnico o evítalo.
- **Dile siempre dónde está y qué pasó**: títulos descriptivos, pasos numerados, confirmación visible tras cada acción.
- **Retroalimentación inmediata** a cada acción (guardado, error, carga) en un lugar y con un estilo consistentes.
- **Previene antes de corregir**: valores por defecto razonables, formatos de ejemplo, restricciones visibles, confirmación en acciones irreversibles.
- **Errores que se pueden reparar**: di qué falló, por qué y cómo arreglarlo; **no borres lo que el usuario escribió**.
- **Siempre una salida**: botón Volver, Cancelar y Deshacer; no atrapes al usuario en un flujo.
- **No dependas de la memoria**: cada paso muestra lo que necesita del anterior; evita pedir datos que ya diste.
- **Sin prisa artificial**: evita cuentas atrás y sesiones que caducan sin aviso; permite guardar el avance.
- **Consistencia**: lo mismo se llama igual y se ve igual en toda la aplicación; sigue las convenciones de la plataforma.
- **Menos es más**: quita lo irrelevante; una pantalla, una tarea principal.

## Seguridad y rendimiento

- Un mensaje demasiado claro puede revelar datos: en el inicio de sesión no digas si fue el correo o la contraseña lo que falló.
- Los dark patterns (opciones engañosas, botones de cancelar escondidos) son un fallo de accesibilidad **y** ético; evítalos.
- La claridad también es rendimiento: menos pasos y menos errores significan menos abandono.

## Checklist de revisión

- [ ] ¿Los mensajes de error explican **qué pasó y cómo arreglarlo** (no "Error" o un código)?
- [ ] ¿Hay botones genéricos ("Aceptar", "OK") o solo íconos sin texto?
- [ ] ¿Los estados vacíos, de carga y de éxito están diseñados?
- [ ] ¿Las acciones destructivas piden confirmación o permiten deshacer?
- [ ] ¿El texto usa jerga interna o términos técnicos que un cliente no entendería?
