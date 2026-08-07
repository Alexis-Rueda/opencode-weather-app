import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadCities, saveCities, findCity } from "../src/storage/citiesStorage.ts";
import type { City } from "../src/types/City.ts";

let tmpDir: string;
let origHome: string;

const madrid: City = {
  id: "40.4168,-3.7038",
  name: "Madrid",
  country: "España",
  admin1: "Madrid",
  latitude: 40.4168,
  longitude: -3.7038,
};

const tokyo: City = {
  id: "35.6762,139.6503",
  name: "Tokyo",
  country: "Japón",
  latitude: 35.6762,
  longitude: 139.6503,
};

beforeAll(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), "weather-test-cities-"));
  origHome = process.env.HOME ?? process.env.USERPROFILE ?? "";
  process.env.HOME = tmpDir;
  process.env.USERPROFILE = tmpDir;
});

afterAll(async () => {
  process.env.HOME = origHome;
  process.env.USERPROFILE = origHome;
  await rm(tmpDir, { recursive: true, force: true });
});

describe("loadCities", () => {
  test("archivo inexistente devuelve []", async () => {
    const cities = await loadCities();
    expect(cities).toEqual([]);
  });

  test("JSON inválido devuelve []", async () => {
    const configDir = join(tmpDir, ".config", "weather-cli");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(configDir, { recursive: true });
    await writeFile(join(configDir, "cities.json"), "not json");
    const cities = await loadCities();
    expect(cities).toEqual([]);
  });

  test("no-array devuelve []", async () => {
    const configDir = join(tmpDir, ".config", "weather-cli");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(configDir, { recursive: true });
    await writeFile(join(configDir, "cities.json"), '{"a":1}');
    const cities = await loadCities();
    expect(cities).toEqual([]);
  });

  test("mezcla válido/inválido filtra los inválidos", async () => {
    const configDir = join(tmpDir, ".config", "weather-cli");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(configDir, { recursive: true });
    const data = [madrid, { id: 123 }, tokyo];
    await writeFile(join(configDir, "cities.json"), JSON.stringify(data));
    const cities = await loadCities();
    expect(cities).toHaveLength(2);
    expect(cities[0]!.name).toBe("Madrid");
    expect(cities[1]!.name).toBe("Tokyo");
  });

  test("ciudades válidas se cargan correctamente", async () => {
    const configDir = join(tmpDir, ".config", "weather-cli");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(configDir, { recursive: true });
    await writeFile(join(configDir, "cities.json"), JSON.stringify([madrid]));
    const cities = await loadCities();
    expect(cities).toHaveLength(1);
    expect(cities[0]!.id).toBe(madrid.id);
  });
});

describe("saveCities", () => {
  test("round-trip save/load", async () => {
    await saveCities([madrid, tokyo]);
    const loaded = await loadCities();
    expect(loaded).toHaveLength(2);
    expect(loaded[0]!.name).toBe("Madrid");
    expect(loaded[1]!.name).toBe("Tokyo");
  });

  test("sobrescribe contenido anterior", async () => {
    await saveCities([madrid]);
    await saveCities([tokyo]);
    const loaded = await loadCities();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.name).toBe("Tokyo");
  });

  test("guarda array vacío", async () => {
    await saveCities([madrid]);
    await saveCities([]);
    const loaded = await loadCities();
    expect(loaded).toEqual([]);
  });
});

describe("findCity", () => {
  const cities = [madrid, tokyo];

  test("encuentra ciudad por id", () => {
    expect(findCity(cities, madrid.id)).toBe(madrid);
  });

  test("id no encontrado devuelve undefined", () => {
    expect(findCity(cities, "no-existe")).toBeUndefined();
  });

  test("id null devuelve undefined", () => {
    expect(findCity(cities, null)).toBeUndefined();
  });
});
