import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import type { City } from "../types/City.ts";
import { getDailyForecast } from "../api/weather.ts";
import { findCity } from "../storage/citiesStorage.ts";
import { parseIndex, prompt } from "../presentation/input.ts";
import { output } from "../presentation/output.ts";
import { formatDailyForecast } from "../utils/format.ts";
import { listCities } from "./listCities.ts";

async function showForecast(state: AppState, city: City): Promise<void> {
  try {
    const forecast = await getDailyForecast(city.latitude, city.longitude, state.unit);
    output.line("\n" + formatDailyForecast(city, forecast, state.unit));
  } catch (err) {
    output.red(`  Error: ${(err as Error).message}`);
  }
}

export async function showDefaultForecast(state: AppState): Promise<ActionResult> {
  const city = findCity(state.cities, state.defaultCityId);
  if (!city) {
    output.dim("  No hay ciudad default. Usa opción 5 para establecer una.");
    return "continue";
  }
  await showForecast(state, city);
  return "continue";
}

export async function showCityForecast(state: AppState): Promise<ActionResult> {
  if (state.cities.length === 0) {
    output.dim("  No hay ciudades guardadas. Usa opción 3 para agregar.");
    return "continue";
  }
  output.line("  Ciudades:");
  listCities(state);
  const raw = await prompt("  Selecciona ciudad: ");
  const idx = parseIndex(raw, state.cities.length);
  if (idx === null) {
    output.dim("  Índice inválido.");
    return "continue";
  }
  const city = state.cities[idx - 1];
  if (!city) return "continue";
  await showForecast(state, city);
  return "continue";
}
