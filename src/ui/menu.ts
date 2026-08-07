import type { AppState } from "../types.ts";
import { BANNER, SEPARATOR } from "./ascii.ts";

function unitTag(unit: AppState["unit"]): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function renderMenu(state: AppState): string {
  const lines: string[] = [
    SEPARATOR,
    `  ${BANNER}`,
    SEPARATOR,
    "  1. Clima de ciudad default",
    `  2. Clima de todas las ciudades (${state.cities.length})`,
    "  3. Buscar y agregar ciudad",
    "  4. Eliminar ciudad",
    "  5. Establecer ciudad default",
    `  8. Ajustes (${unitTag(state.unit)})`,
    "  9. Salir",
    SEPARATOR,
    "  Selecciona una opción: ",
  ];
  return lines.join("\n");
}
