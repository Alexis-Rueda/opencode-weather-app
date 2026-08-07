# AGENTS.md

## Stack
- Bun runtime + TypeScript, ESM. Entrypoint: `index.ts` (set as `module` in `package.json`).
- No `scripts` in `package.json`; no test/lint/typecheck configs wired up.

## Commands
- Run: `bun run index.ts`
- Typecheck (compile-check, since `tsconfig.json` has `noEmit`): `bun build --no-bundle --target=bun ./index.ts`
- Install deps: `bun install`
- Build standalone executable (project goal per `README.md`): `bun build --compile ./index.ts --outfile ./weather`

## tsconfig quirks
- `module: Preserve`, `moduleResolution: bundler`, `verbatimModuleSyntax: true`, `allowImportingTsExtensions: true`, `noEmit: true`.
- `types: ["bun"]` — use Bun globals/types, not Node typings.
- Strict flags on: `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`.

## Toolchain rules
- See `bun-instructions.md` at repo root for Bun-first conventions (run with `bun`, test with `bun test`, install with `bun install`, etc.). Already provided.

## Conventions

- Code identifiers and useful comments in English (per global agent rules).
- Puedes usar `@bun-instructions.md` para obtener instruciones de Bun.
- No comments unless they add value.
- OpenMeteo APIs (no key required) — base URLs in `README.md`:
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
  - Forecast: `https://api.open-meteo.com/v1/forecast`
