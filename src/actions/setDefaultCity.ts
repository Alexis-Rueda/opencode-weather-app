import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import { parseIndex, prompt } from "../presentation/input.ts";
import { output } from "../presentation/output.ts";
import { listCities } from "./listCities.ts";

export async function setDefaultCity(state: AppState): Promise<ActionResult> {
  if (state.cities.length === 0) {
    output.dim("  No hay ciudades guardadas. Agrega una con opción 3.");
    return "continue";
  }
  output.line("  Ciudades:");
  listCities(state);
  const raw = await prompt("  Selecciona default: ");
  const idx = parseIndex(raw, state.cities.length);
  if (idx === null) {
    output.dim("  Índice inválido.");
    return "continue";
  }
  const chosen = state.cities[idx - 1];
  if (!chosen) return "continue";
  state.defaultCityId = chosen.id;
  output.green(`  Default: ${chosen.name}, ${chosen.country}`);
  return "continue";
}
