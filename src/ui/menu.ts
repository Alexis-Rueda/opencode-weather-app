import type { AppState } from "../types.ts";
import { c } from "./colors.ts";
import { BANNER, SEPARATOR } from "./ascii.ts";

function unitTag(unit: AppState["unit"]): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function renderMenu(state: AppState): string {
  const count = c.dim(`(${state.cities.length})`);
  const lines: string[] = [
    c.cyan(SEPARATOR),
    `  ${c.bold(BANNER)}`,
    c.cyan(SEPARATOR),
    "  1. Clima de ciudad default",
    `  2. Clima de todas las ciudades ${count}`,
    "  3. Buscar y agregar ciudad",
    "  4. Eliminar ciudad",
    "  5. Establecer ciudad default",
    "  6. Pronóstico 7 días (ciudad default)",
    "  7. Pronóstico 7 días (elegir ciudad)",
    `  8. Ajustes (${c.cyan(unitTag(state.unit))})`,
    "  9. Salir",
    c.cyan(SEPARATOR),
    c.cyan("  Selecciona una opción: "),
  ];
  return lines.join("\n");
}
