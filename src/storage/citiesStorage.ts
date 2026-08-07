import type { City } from "../types/City.ts";
import { configFilePath, ensureConfigDir } from "./paths.ts";

function citiesPath(): string {
  return configFilePath("cities.json");
}

function isValidCity(raw: unknown): raw is City {
  if (!raw || typeof raw !== "object") return false;
  const city = raw as Record<string, unknown>;
  return (
    typeof city.id === "string" &&
    typeof city.name === "string" &&
    typeof city.country === "string" &&
    typeof city.latitude === "number" &&
    typeof city.longitude === "number"
  );
}

export async function loadCities(): Promise<City[]> {
  const file = Bun.file(citiesPath());
  if (!(await file.exists())) return [];

  try {
    const parsed: unknown = JSON.parse(await file.text());
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCity);
  } catch {
    return [];
  }
}

export async function saveCities(cities: City[]): Promise<void> {
  await ensureConfigDir();
  await Bun.write(citiesPath(), JSON.stringify(cities, null, 2));
}

export function findCity(cities: City[], id: string | null): City | undefined {
  if (!id) return undefined;
  return cities.find((city) => city.id === id);
}
