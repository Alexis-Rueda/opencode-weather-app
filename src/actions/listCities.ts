import type { AppState } from "../types/AppState.ts";
import { formatCityListItem } from "../utils/format.ts";
import { output } from "../presentation/output.ts";

export function listCities(state: AppState): void {
  if (state.cities.length === 0) {
    output.dim("  No hay ciudades guardadas.");
    return;
  }
  state.cities.forEach((city, i) => output.line(formatCityListItem(i + 1, city)));
}
