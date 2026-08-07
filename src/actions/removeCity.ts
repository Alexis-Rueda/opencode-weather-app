import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import { parseIndex, prompt } from "../presentation/input.ts";
import { output } from "../presentation/output.ts";
import { listCities } from "./listCities.ts";

export async function removeCity(state: AppState): Promise<ActionResult> {
  if (state.cities.length === 0) {
    output.dim("  No hay ciudades para eliminar.");
    return "continue";
  }
  output.line("  Ciudades:");
  listCities(state);
  const raw = await prompt("  Selecciona índice a eliminar: ");
  const idx = parseIndex(raw, state.cities.length);
  if (idx === null) {
    output.dim("  Índice inválido.");
    return "continue";
  }
  const removed = state.cities.splice(idx - 1, 1)[0];
  if (!removed) return "continue";
  if (state.defaultCityId === removed.id) {
    state.defaultCityId = null;
  }
  output.green(`  Eliminada: ${removed.name}, ${removed.country}`);
  return "continue";
}
