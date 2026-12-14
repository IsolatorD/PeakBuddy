---
trigger: model_decision
description: Convenciones de testing para PeakBuddy (aplicar al crear o modificar archivos *.test.ts o *.test.tsx).
---

# Guía de Testing — PeakBuddy

1. **Ubicación colocada:** cada test vive en la misma carpeta que el archivo que prueba (`ProgressBar.test.ts(x)` para componentes en `PascalCase`, `useTodayDashboard.test.ts` o `engine.test.ts` en `camelCase` para lógica/hooks). No crear carpetas `__tests__/` separadas.
2. **Estructura ordenada:**
   - `describe` raíz nombrando capa y archivo (ej. `Engine: workouts/engine.ts`, `Atom: ProgressBar.tsx`, `Hook: useTodayDashboard.ts`).
   - `describe` anidados por escenario cuando haya varios casos (`Render`, `Props`, `Callbacks`, `Edge cases`).
3. **Cobertura práctica:** probar valores por defecto, límites/edge cases (`0`, negativos, vacíos), callbacks y reglas de negocio deterministas.
4. **Ejecución:** correr `npm test` antes de dar por terminada cualquier tarea.
