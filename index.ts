import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { AppState, City, Unit } from "./src/types.ts";
import { loadState, saveState } from "./src/storage/store.ts";
import { renderMenu } from "./src/ui/menu.ts";
import {
  formatCityListItem,
  formatCityWeather,
  formatSearchResult,
  formatDailyForecast,
} from "./src/ui/format.ts";
import { getCurrentWeather, getDailyForecast } from "./src/services/weather.ts";
import { searchCities } from "./src/services/geocoding.ts";
import { c } from "./src/ui/colors.ts";

const rl = createInterface({ input: stdin, output: stdout });

function prompt(question: string): Promise<string> {
  return rl.question(question);
}

function parseIndex(raw: string, max: number): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (n < 1 || n > max) return null;
  return n;
}

function findCity(state: AppState, id: string | null): City | undefined {
  if (!id) return undefined;
  return state.cities.find((c) => c.id === id);
}

function toggleUnit(unit: Unit): Unit {
  return unit === "celsius" ? "fahrenheit" : "celsius";
}

async function showDefaultWeather(state: AppState): Promise<void> {
  const city = findCity(state, state.defaultCityId);
  if (!city) {
    console.log(c.dim("  No hay ciudad default. Usa opción 5 para establecer una."));
    return;
  }
  try {
    const weather = await getCurrentWeather(
      city.latitude,
      city.longitude,
      state.unit,
    );
    console.log("\n" + formatCityWeather(city, weather));
  } catch (err) {
    console.log(c.red(`  Error: ${(err as Error).message}`));
  }
}

async function showAllWeather(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log(c.dim("  No hay ciudades guardadas. Usa opción 3 para agregar."));
    return;
  }
  try {
    const results = await Promise.all(
      state.cities.map(async (city) => {
        const weather = await getCurrentWeather(
          city.latitude,
          city.longitude,
          state.unit,
        );
        return { city, weather };
      }),
    );
    console.log("");
    for (const { city, weather } of results) {
      console.log(formatCityWeather(city, weather));
    }
  } catch (err) {
    console.log(c.red(`  Error: ${(err as Error).message}`));
  }
}

async function searchAndAdd(state: AppState): Promise<void> {
  const query = await prompt("  Ciudad a buscar: ");
  let results: City[];
  try {
    results = await searchCities(query);
  } catch (err) {
    console.log(c.red(`  Error: ${(err as Error).message}`));
    return;
  }

  if (results.length === 0) {
    console.log(c.dim("  No se encontraron ciudades."));
    return;
  }

  console.log("  Resultados:");
  results.forEach((c, i) => console.log(formatSearchResult(i + 1, c)));

  const idx = parseIndex(await prompt("  Selecciona índice: "), results.length);
  if (idx === null) {
    console.log(c.dim("  Selección inválida."));
    return;
  }

  const chosen = results[idx - 1];
  if (!chosen) {
    console.log(c.dim("  Selección inválida."));
    return;
  }

  if (state.cities.some((c) => c.id === chosen.id)) {
    console.log(c.dim("  Esta ciudad ya está en la lista."));
    return;
  }

  state.cities.push(chosen);
  console.log(c.green(`  Agregada: ${chosen.name}, ${chosen.country}`));
}

async function removeCity(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log(c.dim("  No hay ciudades para eliminar."));
    return;
  }
  console.log("  Ciudades:");
  state.cities.forEach((c, i) => console.log(formatCityListItem(i + 1, c)));
  const idx = parseIndex(await prompt("  Selecciona índice a eliminar: "), state.cities.length);
  if (idx === null) {
    console.log(c.dim("  Índice inválido."));
    return;
  }
  const removed = state.cities.splice(idx - 1, 1)[0];
  if (!removed) return;
  if (state.defaultCityId === removed.id) {
    state.defaultCityId = null;
  }
  console.log(c.green(`  Eliminada: ${removed.name}, ${removed.country}`));
}

async function setDefaultCity(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log(c.dim("  No hay ciudades guardadas. Agrega una con opción 3."));
    return;
  }
  console.log("  Ciudades:");
  state.cities.forEach((c, i) => console.log(formatCityListItem(i + 1, c)));
  const idx = parseIndex(await prompt("  Selecciona default: "), state.cities.length);
  if (idx === null) {
    console.log(c.dim("  Índice inválido."));
    return;
  }
  const chosen = state.cities[idx - 1];
  if (!chosen) return;
  state.defaultCityId = chosen.id;
  console.log(c.green(`  Default: ${chosen.name}, ${chosen.country}`));
}

async function showDefaultForecast(state: AppState): Promise<void> {
  const city = findCity(state, state.defaultCityId);
  if (!city) {
    console.log(c.dim("  No hay ciudad default. Usa opción 5 para establecer una."));
    return;
  }
  try {
    const forecast = await getDailyForecast(city.latitude, city.longitude, state.unit);
    console.log("\n" + formatDailyForecast(city, forecast, state.unit));
  } catch (err) {
    console.log(c.red(`  Error: ${(err as Error).message}`));
  }
}

async function showCityForecast(state: AppState): Promise<void> {
  if (state.cities.length === 0) {
    console.log(c.dim("  No hay ciudades guardadas. Usa opción 3 para agregar."));
    return;
  }
  console.log("  Ciudades:");
  state.cities.forEach((c, i) => console.log(formatCityListItem(i + 1, c)));
  const idx = parseIndex(await prompt("  Selecciona ciudad: "), state.cities.length);
  if (idx === null) {
    console.log(c.dim("  Índice inválido."));
    return;
  }
  const city = state.cities[idx - 1];
  if (!city) return;
  try {
    const forecast = await getDailyForecast(city.latitude, city.longitude, state.unit);
    console.log("\n" + formatDailyForecast(city, forecast, state.unit));
  } catch (err) {
    console.log(c.red(`  Error: ${(err as Error).message}`));
  }
}

type ActionResult = "continue" | "exit";

async function dispatch(state: AppState, option: string): Promise<ActionResult> {
  switch (option) {
    case "1":
      await showDefaultWeather(state);
      return "continue";
    case "2":
      await showAllWeather(state);
      return "continue";
    case "3":
      await searchAndAdd(state);
      return "continue";
    case "4":
      await removeCity(state);
      return "continue";
    case "5":
      await setDefaultCity(state);
      return "continue";
    case "6":
      await showDefaultForecast(state);
      return "continue";
    case "7":
      await showCityForecast(state);
      return "continue";
    case "8": {
      state.unit = toggleUnit(state.unit);
      console.log(c.green(`  Unidad: ${state.unit === "celsius" ? "°C" : "°F"}`));
      return "continue";
    }
    case "9":
      return "exit";
    default:
      console.log(c.dim("  Opción inválida."));
      return "continue";
  }
}

async function main(): Promise<void> {
  const state = await loadState();
  let running = true;

  while (running) {
    process.stdout.write("\n" + renderMenu(state));
    const raw = await prompt("");
    const result = await dispatch(state, raw.trim());
    if (result === "exit") running = false;
    await saveState(state);
  }

  rl.close();
  console.log(c.green("  ¡Hasta luego!"));
}

await main();
