import type { AppState } from "./src/types/AppState.ts";
import type { ActionResult } from "./src/types/MenuOption.ts";
import { loadCities, saveCities } from "./src/storage/citiesStorage.ts";
import { loadSettings, saveSettings } from "./src/storage/settingsStorage.ts";
import { closeInput, prompt } from "./src/presentation/input.ts";
import { renderMenu } from "./src/presentation/menu.ts";
import { output } from "./src/presentation/output.ts";
import { showAllWeather, showDefaultWeather } from "./src/actions/getWeather.ts";
import { showCityForecast, showDefaultForecast } from "./src/actions/getForecast.ts";
import { addCity } from "./src/actions/addCity.ts";
import { removeCity } from "./src/actions/removeCity.ts";
import { setDefaultCity } from "./src/actions/setDefaultCity.ts";
import { toggleUnit } from "./src/actions/toggleUnit.ts";

async function loadState(): Promise<AppState> {
  const cities = await loadCities();
  const settings = await loadSettings();
  if (settings.defaultCityId && !cities.some((city) => city.id === settings.defaultCityId)) {
    settings.defaultCityId = null;
  }
  return { ...settings, cities };
}

async function saveState(state: AppState): Promise<void> {
  await Promise.all([saveCities(state.cities), saveSettings(state)]);
}

async function dispatch(state: AppState, option: string): Promise<ActionResult> {
  switch (option) {
    case "1":
      return showDefaultWeather(state);
    case "2":
      return showAllWeather(state);
    case "3":
      return addCity(state);
    case "4":
      return removeCity(state);
    case "5":
      return setDefaultCity(state);
    case "6":
      return showDefaultForecast(state);
    case "7":
      return showCityForecast(state);
    case "8":
      return toggleUnit(state);
    case "9":
      return "exit";
    default:
      output.dim("  Opción inválida.");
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

  closeInput();
  output.green("  ¡Hasta luego!");
}

await main();
