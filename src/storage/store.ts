import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { EMPTY_STATE, type AppState, type Unit } from "../types.ts";

function getConfigDir(): string {
  const home = homedir();
  return join(home, ".config", "weather-cli");
}

function getConfigPath(): string {
  return join(getConfigDir(), "data.json");
}

function isUnit(value: unknown): value is Unit {
  return value === "celsius" || value === "fahrenheit";
}

function sanitize(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_STATE };
  const obj = raw as Partial<AppState>;

  const cities = Array.isArray(obj.cities)
    ? obj.cities.filter(
        (c): c is AppState["cities"][number] =>
          !!c &&
          typeof c === "object" &&
          typeof c.id === "string" &&
          typeof c.name === "string" &&
          typeof c.country === "string" &&
          typeof c.latitude === "number" &&
          typeof c.longitude === "number",
      )
    : [];

  return {
    defaultCityId:
      typeof obj.defaultCityId === "string" &&
      cities.some((c) => c.id === obj.defaultCityId)
        ? obj.defaultCityId
        : null,
    cities,
    unit: isUnit(obj.unit) ? obj.unit : "celsius",
  };
}

export async function loadState(): Promise<AppState> {
  const path = getConfigPath();
  const file = Bun.file(path);
  if (!(await file.exists())) return { ...EMPTY_STATE };

  try {
    const text = await file.text();
    const parsed: unknown = JSON.parse(text);
    return sanitize(parsed);
  } catch {
    return { ...EMPTY_STATE };
  }
}

export async function saveState(state: AppState): Promise<void> {
  const dir = getConfigDir();
  await mkdir(dir, { recursive: true });
  const path = getConfigPath();
  await Bun.write(path, JSON.stringify(state, null, 2));
}
