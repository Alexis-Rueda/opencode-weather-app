# Plan de implementación: testing automático con Bun

## Objetivo
Suite de tests con `bun test`, gate de build que falle si tests o typecheck no pasan.

## Pasos

### Paso 1 — Configuración base
- Añadir scripts a `package.json`:
  - `test`: `bun test`
  - `typecheck`: `bunx tsc --noEmit`
  - `build`: `bun test && bunx tsc --noEmit && bun build --compile index.ts --outfile weather`
- Actualizar `.gitignore` para excluir `tests/.tmp/`.

### Paso 2 — Setup global de tests
- Crear `tests/setup.ts` con helpers:
  - `tmpConfigDir()`: crea directorio temporal y expone path
  - `withMockedPaths(path)`: stub de `src/storage/paths.ts`
  - `mockFetch(handler)`: reemplaza `globalThis.fetch`
  - `restoreFetch(original)`: restaura fetch
- Crear `bunfig.toml` con `preload = ["./tests/setup.ts"]` (opcional, solo si aporta).

### Paso 3 — Tests de unidades puras
- `tests/format.test.ts`: `describeWeather`, `formatTemperature`, `formatCityWeather`, `formatCityListItem`, `formatSearchResult`, `formatDailyForecast`.
- `tests/input.test.ts`: `parseIndex` con casos vacío, no-numérico, "0", > max, válido.

### Paso 4 — Tests de storage
- `tests/paths.test.ts`: `configDir`, `configFilePath`, `ensureConfigDir` (mockeando `paths.ts` o vía `HOME`/`USERPROFILE`).
- `tests/citiesStorage.test.ts`: archivo inexistente, JSON inválido, no-array, mixto válido/inválido, round-trip save/load.
- `tests/settingsStorage.test.ts`: archivo inexistente, JSON inválido, `unit` inválido, `defaultCityId` no-string, round-trip.

### Paso 5 — Tests de menu
- `tests/menu.test.ts`: `renderMenu` contiene banner, separador, todas las opciones; suffix dinámico (cities count + unit tag).

### Paso 6 — Tests de API (fetch mockeado)
- `tests/api/geocoding.test.ts`: query vacío, OK con/sin `admin1`, error HTTP, sin resultados.
- `tests/api/weather.test.ts`:
  - `getCurrentWeather`: OK, incompleto, error HTTP.
  - `getDailyForecast`: OK, `days` length mismatch, error HTTP.

### Paso 7 — Tests de acciones no interactivas
- `tests/actions/listCities.test.ts`: vacía, con ciudades.
- `tests/actions/toggleUnit.test.ts`: alterna celsius ↔ fahrenheit.
- `tests/actions/getWeather.test.ts`:
  - `showDefaultWeather`: sin default, con default (mock fetch).
  - `showAllWeather`: sin ciudades, con ciudades (mock fetch).
- `tests/actions/getForecast.test.ts`:
  - `showDefaultForecast`: sin default, con default.
  - `showCityForecast`: sin ciudades, índice inválido, éxito.

### Paso 8 — Tests de acciones interactivas (prompt mockeado)
- `tests/actions/addCity.test.ts`: sin resultados, índice inválido, duplicado, éxito.
- `tests/actions/removeCity.test.ts`: sin ciudades, índice inválido, éxito (con/sin default match).
- `tests/actions/setDefaultCity.test.ts`: sin ciudades, índice inválido, éxito.

### Paso 9 — Validación
- Correr `bun test`: verde.
- Correr `bun run typecheck`: verde.
- Correr `bun run build`: verde, genera `weather`.
- Forzar fallo de un test → `bun run build` debe abortar antes de compilar.

## Convenciones
- Un archivo de test por unidad/acción testeada.
- Nombre: `<module>.test.ts` (consistente).
- Estructura `tests/` espejo de `src/` para subcarpetas (`api/`, `actions/`).
- Helpers en `tests/setup.ts`.
- Mocks con `bun:test` (`mock`, `spyOn`, `mock.module()`).

## Riesgos conocidos
- `paths.ts` usa `homedir()` directo → mockear el módulo entero en tests que dependan de él.
- `presentation/input.ts` instancia `readline` a nivel de módulo → `mock.module()` antes de importar acciones.
- `presentation/output.ts` usa `console.log` → `spyOn(console, "log")` para verificar mensajes.
