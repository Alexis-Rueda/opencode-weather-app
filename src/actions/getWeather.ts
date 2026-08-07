import type { AppState } from "../types/AppState.ts";
import type { ActionResult } from "../types/MenuOption.ts";
import { findCity } from "../storage/citiesStorage.ts";
import { output } from "../presentation/output.ts";
import { formatCityWeather } from "../utils/format.ts";
import { getCurrentWeather } from "../api/weather.ts";
import type { City } from "../types/City.ts";

async function showCityWeather(state: AppState, city: City): Promise<void> {
  try {
    const weather = await getCurrentWeather(city.latitude, city.longitude, state.unit);
    output.line("\n" + formatCityWeather(city, weather));
  } catch (err) {
    output.red(`  Error: ${(err as Error).message}`);
  }
}

export async function showDefaultWeather(state: AppState): Promise<ActionResult> {
  const city = findCity(state.cities, state.defaultCityId);
  if (!city) {
    output.dim("  No hay ciudad default. Usa opción 5 para establecer una.");
    return "continue";
  }
  await showCityWeather(state, city);
  return "continue";
}

export async function showAllWeather(state: AppState): Promise<ActionResult> {
  if (state.cities.length === 0) {
    output.dim("  No hay ciudades guardadas. Usa opción 3 para agregar.");
    return "continue";
  }
  try {
    const results = await Promise.all(
      state.cities.map(async (city) => ({
        city,
        weather: await getCurrentWeather(city.latitude, city.longitude, state.unit),
      })),
    );
    output.line("");
    for (const { city, weather } of results) {
      output.line(formatCityWeather(city, weather));
    }
  } catch (err) {
    output.red(`  Error: ${(err as Error).message}`);
  }
  return "continue";
}
