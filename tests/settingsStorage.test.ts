import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadSettings, saveSettings } from "../src/storage/settingsStorage.ts";
import type { Settings } from "../src/types/Settings.ts";

let tmpDir: string;
let origHome: string;

const madridId = "40.4168,-3.7038";

beforeAll(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), "weather-test-settings-"));
  origHome = process.env.HOME ?? process.env.USERPROFILE ?? "";
  process.env.HOME = tmpDir;
  process.env.USERPROFILE = tmpDir;
});

afterAll(async () => {
  process.env.HOME = origHome;
  process.env.USERPROFILE = origHome;
  await rm(tmpDir, { recursive: true, force: true });
});

async function writeSettings(raw: unknown): Promise<void> {
  const configDir = join(tmpDir, ".config", "weather-cli");
  await mkdir(configDir, { recursive: true });
  await writeFile(join(configDir, "settings.json"), JSON.stringify(raw));
}

describe("loadSettings", () => {
  test("archivo inexistente devuelve EMPTY_SETTINGS", async () => {
    const settings = await loadSettings();
    expect(settings.defaultCityId).toBeNull();
    expect(settings.unit).toBe("celsius");
  });

  test("JSON inválido devuelve EMPTY_SETTINGS", async () => {
    await writeSettings("not json");
    const settings = await loadSettings();
    expect(settings.defaultCityId).toBeNull();
    expect(settings.unit).toBe("celsius");
  });

  test("objeto vacío devuelve defaults", async () => {
    await writeSettings({});
    const settings = await loadSettings();
    expect(settings.defaultCityId).toBeNull();
    expect(settings.unit).toBe("celsius");
  });

  test("unit inválido se normaliza a celsius", async () => {
    await writeSettings({ unit: "kelvin", defaultCityId: null });
    const settings = await loadSettings();
    expect(settings.unit).toBe("celsius");
  });

  test("defaultCityId no-string se normaliza a null", async () => {
    await writeSettings({ unit: "celsius", defaultCityId: 123 });
    const settings = await loadSettings();
    expect(settings.defaultCityId).toBeNull();
  });

  test("valores válidos se mantienen", async () => {
    await writeSettings({ unit: "fahrenheit", defaultCityId: madridId });
    const settings = await loadSettings();
    expect(settings.unit).toBe("fahrenheit");
    expect(settings.defaultCityId).toBe(madridId);
  });
});

describe("saveSettings", () => {
  test("round-trip save/load", async () => {
    const original: Settings = { unit: "fahrenheit", defaultCityId: madridId };
    await saveSettings(original);
    const loaded = await loadSettings();
    expect(loaded.unit).toBe("fahrenheit");
    expect(loaded.defaultCityId).toBe(madridId);
  });

  test("sobrescribe contenido anterior", async () => {
    await saveSettings({ unit: "fahrenheit", defaultCityId: madridId });
    await saveSettings({ unit: "celsius", defaultCityId: null });
    const loaded = await loadSettings();
    expect(loaded.unit).toBe("celsius");
    expect(loaded.defaultCityId).toBeNull();
  });
});
