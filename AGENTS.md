# AGENTS.md

## Stack
- Bun runtime + TypeScript, ESM. Entrypoint: `index.ts`.
- `package.json` scripts: `start` (run), `dev` (watch), `build` (compile to `weather`).

## Commands
- Run: `bun run index.ts`.
- Typecheck: `bun build --no-bundle --target=bun ./index.ts` o `bunx tsc --noEmit`.
- Install: `bun install`.
- Build executable: `bun build --compile index.ts --outfile weather`.

## tsconfig quirks
- `module: Preserve`, `moduleResolution: bundler`, `verbatimModuleSyntax: true`, `allowImportingTsExtensions: true`, `noEmit: true`.
- `types: ["bun"]` — use Bun globals/types, not Node typings.
- Strict flags on: `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`.

## Source layout
```
src/
├── actions/        # Acciones del menú (cada opción → un archivo)
├── presentation/   # CLI: menu, input, output, ascii
├── storage/        # citiesStorage, settingsStorage, paths
├── types/          # City, Weather, Settings, AppState, MenuOption
├── api/            # OpenMeteo: geocoding, weather
└── utils/          # format, constants, colors
index.ts            # Entrypoint: loadState → loop (renderMenu → dispatch → saveState)
```

## Storage
- Directorio: `~/.config/weather-cli/`.
- `cities.json` — `City[]` (validado con `isValidCity` al cargar).
- `settings.json` — `{ defaultCityId: string | null, unit: "celsius" | "fahrenheit" }`.
- `loadState` cruza ambos: si `defaultCityId` no existe en `cities`, se setea a `null`.

## Conventions
- Code identifiers in English. No comments unless they add value.
- `City.id` se genera en `api/geocoding.ts` como `"${latitude},${longitude}"`.
- URLs OpenMeteo centralizadas en `utils/constants.ts`.

## Toolchain rules
- See `bun-instructions.md` at repo root.
