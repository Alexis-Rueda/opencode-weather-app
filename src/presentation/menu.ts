import type { AppState } from "../types/AppState.ts";
import type { MenuOption } from "../types/MenuOption.ts";
import { c } from "../utils/colors.ts";
import { BANNER, SEPARATOR } from "./ascii.ts";

function unitTag(unit: AppState["unit"]): string {
  return unit === "celsius" ? "°C" : "°F";
}

export const MENU_OPTIONS: MenuOption[] = [
  { key: "1", label: "Clima de ciudad default" },
  {
    key: "2",
    label: "Clima de todas las ciudades",
    suffix: (state) => ` ${c.dim(`(${state.cities.length})`)}`,
  },
  { key: "3", label: "Buscar y agregar ciudad" },
  { key: "4", label: "Eliminar ciudad" },
  { key: "5", label: "Establecer ciudad default" },
  { key: "6", label: "Pronóstico 7 días (ciudad default)" },
  { key: "7", label: "Pronóstico 7 días (elegir ciudad)" },
  { key: "8", label: "Ajustes", suffix: (state) => ` (${c.cyan(unitTag(state.unit))})` },
  { key: "9", label: "Salir" },
];

export function renderMenu(state: AppState): string {
  const lines = [
    c.cyan(SEPARATOR),
    `  ${c.bold(BANNER)}`,
    c.cyan(SEPARATOR),
  ];

  for (const option of MENU_OPTIONS) {
    const suffix = option.suffix ? option.suffix(state) : "";
    lines.push(`  ${option.key}. ${option.label}${suffix}`);
  }

  lines.push(c.cyan(SEPARATOR), c.cyan("  Selecciona una opción: "));
  return lines.join("\n");
}
