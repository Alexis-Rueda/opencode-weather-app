import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import type { City } from "../types/City.ts";
import { searchCities } from "../api/geocoding.ts";
import { parseIndex, prompt } from "../presentation/input.ts";
import { output } from "../presentation/output.ts";
import { formatSearchResult } from "../utils/format.ts";

export async function addCity(state: AppState): Promise<ActionResult> {
  const query = await prompt("  Ciudad a buscar: ");
  let results: City[];
  try {
    results = await searchCities(query);
  } catch (err) {
    output.red(`  Error: ${(err as Error).message}`);
    return "continue";
  }

  if (results.length === 0) {
    output.dim("  No se encontraron ciudades.");
    return "continue";
  }

  output.line("  Resultados:");
  results.forEach((city, i) => output.line(formatSearchResult(i + 1, city)));

  const raw = await prompt("  Selecciona índice: ");
  const idx = parseIndex(raw, results.length);
  if (idx === null) {
    output.dim("  Selección inválida.");
    return "continue";
  }

  const chosen = results[idx - 1];
  if (!chosen) {
    output.dim("  Selección inválida.");
    return "continue";
  }

  if (state.cities.some((city) => city.id === chosen.id)) {
    output.dim("  Esta ciudad ya está en la lista.");
    return "continue";
  }

  state.cities.push(chosen);
  output.green(`  Agregada: ${chosen.name}, ${chosen.country}`);
  return "continue";
}
