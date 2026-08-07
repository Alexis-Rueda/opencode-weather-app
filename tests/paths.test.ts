import { describe, expect, test, beforeAll, afterAll, spyOn } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { configDir, configFilePath, ensureConfigDir } from "../src/storage/paths.ts";

let tmpDir: string;

beforeAll(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), "weather-test-paths-"));
});

afterAll(async () => {
  await rm(tmpDir, { recursive: true, force: true });
});

describe("configDir", () => {
  test("contiene .config y weather-cli", () => {
    const result = configDir();
    expect(result).toContain(".config");
    expect(result).toContain("weather-cli");
  });

  test("es un path absoluto", () => {
    const result = configDir();
    const isAbsolute = result.startsWith("/") || /^[A-Z]:\\/i.test(result);
    expect(isAbsolute).toBe(true);
  });
});

describe("configFilePath", () => {
  test("une configDir con el nombre de archivo", () => {
    const result = configFilePath("cities.json");
    expect(result).toContain("cities.json");
    expect(result).toContain("weather-cli");
  });

  test("funciona con diferentes nombres", () => {
    expect(configFilePath("settings.json")).toContain("settings.json");
    expect(configFilePath("test.txt")).toContain("test.txt");
  });
});

describe("ensureConfigDir", () => {
  test("crea el directorio sin errores", async () => {
    await expect(ensureConfigDir()).resolves.toBeUndefined();
  });
});
