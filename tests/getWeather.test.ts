import { describe, expect, test, mock, afterEach } from "bun:test";
import type { AppState } from "../src/types/AppState.ts";
import { mockFetchJson, restoreFetch } from "./setup.ts";

const baseState: AppState = {
  defaultCityId: null,
  unit: "celsius",
  cities: [],
};

afterEach(() => {
  restoreFetch();
});

describe("toggleUnit", () => {
  test("cambia de celsius a fahrenheit", async () => {
    const { toggleUnit } = await import("../src/actions/toggleUnit.ts");
    const state: AppState = { ...baseState };
    await toggleUnit(state);
    expect(state.unit).toBe("fahrenheit");
  });

  test("cambia de fahrenheit a celsius", async () => {
    const { toggleUnit } = await import("../src/actions/toggleUnit.ts");
    const state: AppState = { ...baseState, unit: "fahrenheit" };
    await toggleUnit(state);
    expect(state.unit).toBe("celsius");
  });

  test("retorna 'continue'", async () => {
    const { toggleUnit } = await import("../src/actions/toggleUnit.ts");
    const result = await toggleUnit({ ...baseState });
    expect(result).toBe("continue");
  });
});

describe("listCities", () => {
  test("sin ciudades muestra mensaje vacío", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { listCities } = await import("../src/actions/listCities.ts");
    listCities(baseState);
    expect(spy).toHaveBeenCalled();
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("No hay ciudades guardadas");
  });

  test("con ciudades imprime cada una", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { listCities } = await import("../src/actions/listCities.ts");
    const state: AppState = {
      ...baseState,
      cities: [
        { id: "1", name: "Madrid", country: "ES", latitude: 40, longitude: -3 },
      ],
    };
    listCities(state);
    expect(spy).toHaveBeenCalled();
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Madrid");
  });
});

describe("showDefaultWeather", () => {
  test("sin defaultCityId muestra mensaje", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { showDefaultWeather } = await import("../src/actions/getWeather.ts");
    const result = await showDefaultWeather(baseState);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("No hay ciudad default");
  });

  test("con defaultCityId inexistente muestra mensaje", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { showDefaultWeather } = await import("../src/actions/getWeather.ts");
    const state: AppState = {
      ...baseState,
      cities: [{ id: "1", name: "A", country: "X", latitude: 0, longitude: 0 }],
    };
    const result = await showDefaultWeather(state);
    expect(result).toBe("continue");
  });

  test("ciudad válida + fetch OK muestra clima", async () => {
    const spy = mock(() => {});
    console.log = spy;
    mockFetchJson({
      current: { temperature_2m: 20, weather_code: 3 },
    });
    const { showDefaultWeather } = await import("../src/actions/getWeather.ts");
    const state: AppState = {
      ...baseState,
      defaultCityId: "1",
      cities: [
        { id: "1", name: "Lima", country: "PE", latitude: -12, longitude: -77 },
      ],
    };
    const result = await showDefaultWeather(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Lima");
  });

  test("fetch fallido muestra error", async () => {
    const spy = mock(() => {});
    console.log = spy;
    mockFetchJson({ error: "fail" }, 500);
    const { showDefaultWeather } = await import("../src/actions/getWeather.ts");
    const state: AppState = {
      ...baseState,
      defaultCityId: "1",
      cities: [
        { id: "1", name: "Lima", country: "PE", latitude: -12, longitude: -77 },
      ],
    };
    const result = await showDefaultWeather(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Error");
  });
});

describe("showAllWeather", () => {
  test("sin ciudades muestra mensaje", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { showAllWeather } = await import("../src/actions/getWeather.ts");
    const result = await showAllWeather(baseState);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("No hay ciudades guardadas");
  });

  test("fetch OK muestra todas las ciudades", async () => {
    const spy = mock(() => {});
    console.log = spy;
    mockFetchJson({
      current: { temperature_2m: 25, weather_code: 1 },
    });
    const { showAllWeather } = await import("../src/actions/getWeather.ts");
    const state: AppState = {
      ...baseState,
      cities: [
        { id: "1", name: "Madrid", country: "ES", latitude: 40, longitude: -3 },
        { id: "2", name: "Lima", country: "PE", latitude: -12, longitude: -77 },
      ],
    };
    const result = await showAllWeather(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Madrid");
    expect(output).toContain("Lima");
  });

  test("fetch fallido muestra error", async () => {
    const spy = mock(() => {});
    console.log = spy;
    mockFetchJson({ error: "fail" }, 500);
    const { showAllWeather } = await import("../src/actions/getWeather.ts");
    const state: AppState = {
      ...baseState,
      cities: [
        { id: "1", name: "A", country: "X", latitude: 0, longitude: 0 },
      ],
    };
    const result = await showAllWeather(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Error");
  });
});
