import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import { output } from "../presentation/output.ts";

export async function toggleUnit(state: AppState): Promise<ActionResult> {
  state.unit = state.unit === "celsius" ? "fahrenheit" : "celsius";
  output.green(`  Unidad: ${state.unit === "celsius" ? "°C" : "°F"}`);
  return "continue";
}
