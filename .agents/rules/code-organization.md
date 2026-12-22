---
trigger: always_on
description: Reglas oficiales de arquitectura uniforme, Atomic Design, Drizzle ORM y estilos para PeakBuddy.
---

# Reglas de Organización y Arquitectura — PeakBuddy

## 1. Arquitectura por Capas (Atomic Design + Features)

Regla estricta de dependencias (un nivel inferior **nunca** importa de uno superior):
```
Screen (src/app/) → Organism (src/features/<dominio>/components/) → Molecule (src/components/molecules/) → Atom (src/components/atoms/)
```

| Nivel | Responsabilidad | Prohibido |
| :--- | :--- | :--- |
| **Atom** (`src/components/atoms/`) | UI pura, recibe props y emite callbacks. | Acceder a Zustand, hooks de dominio o SQLite. |
| **Molecule** (`src/components/molecules/`) | Compone atoms + estado visual ligero. | Lógica de negocio o acceso a repositorios Drizzle. |
| **Organism** (`src/features/<dominio>/components/`) | Conecta con hooks de dominio (`use*.ts`) y despacha acciones. | Definir rutas o importar otros organisms. |
| **Screen** (`src/app/**`) | Wrapper delgado (`< 180` líneas): recibe params de Expo Router, monta organisms/layout. | Queries SQLite directas o lógica pesada inline. |

## 2. Convención de Nombres y Estructura Uniforme por Carpeta (Obligatoria)

### Regla de Nomenclatura y Carpeta Dedicada
- **Componentes UI** (*Atoms, Molecules, Organisms*) — carpeta y archivos en **`PascalCase`** (primera letra en mayúscula):
  - `ProgressBar/ProgressBar.tsx`, `ProgressBar.styles.ts`, `ProgressBarInterface.d.ts`, `ProgressBar.constants.ts`, `ProgressBar.helpers.ts`, `ProgressBar.helpers.test.ts` e `index.ts`.
- **Hooks, contextos, stores, repositorios, helpers y utilidades** — carpeta y archivos en **`camelCase`** (primera letra en minúscula):
  - `useTodayDashboard/useTodayDashboard.ts`, `useTodayDashboardInterface.d.ts`, `useTodayDashboard.test.ts`, `index.ts`.
  - `themeContext/themeContext.tsx`, `themeContextInterface.d.ts`, `index.ts`.
  - `appStore/appStore.ts`, `appStoreInterface.d.ts`, `index.ts`.
- **Cero interfaces inline, estilos separados, cero *magic strings* y helpers puros separados:**
  - Todas las interfaces/tipos de un componente, hook, contexto o store viven en su `*Interface.d.ts` (nunca declaradas inline dentro del `.ts`/`.tsx`).
  - Todos los componentes UI con estilos llevan su propio `ComponentName.styles.ts` (`StyleSheet.create`).
  - Todas las comparaciones contra strings (`status === 'none'`, `side === 'front'`, `language === 'en'`, etc.) deben hacerse contra constantes tipadas (`as const`) importadas desde `ComponentName.constants.ts` (cero *magic strings* inline).
  - Todas las funciones puras usadas por un componente que no dependan de su estado/hooks (formateo, cálculos, mapeos, filtros) deben vivir en `ComponentName.helpers.ts` con su test colocado en `ComponentName.helpers.test.ts`.
- **Rutas de Expo Router (`src/app/**`)**: siguen nombres de ruta en minúscula (`index.tsx`, `_layout.tsx`, `workout/[routineId].tsx`) porque definen los paths de navegación; los organismos/componentes que montan siguen `PascalCase`.

```text
# Atom / Molecule / Organism (PascalCase)
ProgressBar/
├── ProgressBar.tsx              # Vista pura (sin lógica pura ni magic strings)
├── ProgressBar.styles.ts        # StyleSheet.create separado (obligatorio)
├── ProgressBarInterface.d.ts    # Interfaces de props y tipos locales
├── ProgressBar.constants.ts     # Constantes tipadas (as const) para strings y variantes
├── ProgressBar.helpers.ts       # Funciones puras (sin dependencia del state)
├── ProgressBar.helpers.test.ts  # Tests unitarios de los helpers
└── index.ts                     # Re-export limpio

# Hook / Contexto / Store (camelCase)
themeContext/
├── themeContext.tsx             # Implementación
├── themeContextInterface.d.ts   # Interfaces y tipos (cero inline)
└── index.ts                     # Re-export limpio
```

## 3. Base de Datos 100% Drizzle ORM

- Esquemas divididos por dominio en `src/db/schemas/` (`profile.ts`, `workouts.ts`, `nutrition.ts`, `activity.ts`).
- Toda lectura/escritura SQLite vive exclusivamente en `src/db/repositories/<dominio>Repository.ts` usando `db` de `src/db/client.ts`.
- Mantener índices en columnas de *hot path* (`date_iso`, `session_id`, `finished_at`).
- Prohibido escribir SQL crudo dentro de pantallas, hooks o componentes.

## 4. TypeScript, Estilos y Rendimiento RN

- Prohibido `any` implícito (usar `unknown` + narrowing) y `enum` numéricos (usar `as const` + union types).
- Usar `StyleSheet.create()` y tokens de `@/theme/tokens` — cero colores hardcodeados fuera de `tokens.ts`, cero bloques gigantes de estilos inline en JSX.
- Áreas táctiles mínimas `>= 44 px` (`TOUCH_MIN`), `fontVariant: ['tabular-nums']` en cifras y 100% iconos SVG (`lucide-react-native`).
- Usar `FlatList` para listas `> 10–20` ítems y limpiar siempre timers/listeners en `useEffect`.
- Usar siempre path aliases `@/...` y ejecutar `npm run typecheck && npm test` antes de cerrar cualquier tarea.
