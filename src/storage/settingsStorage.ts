import type { Unit } from "../types/Weather.ts";
import { EMPTY_SETTINGS, type Settings } from "../types/Settings.ts";
import { configFilePath, ensureConfigDir } from "./paths.ts";

function settingsPath(): string {
  return configFilePath("settings.json");
}

function isUnit(value: unknown): value is Unit {
  return value === "celsius" || value === "fahrenheit";
}

function sanitize(raw: unknown): Settings {
  if (!raw || typeof raw !== "object") return { ...EMPTY_SETTINGS };
  const obj = raw as Partial<Settings>;
  return {
    defaultCityId: typeof obj.defaultCityId === "string" ? obj.defaultCityId : null,
    unit: isUnit(obj.unit) ? obj.unit : "celsius",
  };
}

export async function loadSettings(): Promise<Settings> {
  const file = Bun.file(settingsPath());
  if (!(await file.exists())) return { ...EMPTY_SETTINGS };

  try {
    return sanitize(JSON.parse(await file.text()));
  } catch {
    return { ...EMPTY_SETTINGS };
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await ensureConfigDir();
  await Bun.write(settingsPath(), JSON.stringify(settings, null, 2));
}
