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

const cityA = { id: "40,-3", name: "Madrid", country: "ES", latitude: 40, longitude: -3 };
const cityB = { id: "48,2", name: "Paris", country: "FR", latitude: 48, longitude: 2 };

describe("showDefaultForecast", () => {
  test("sin defaultCityId muestra mensaje", async () => {
    const spy = mock(() => {});
    console.log = spy;
    const { showDefaultForecast } = await import("../src/actions/getForecast.ts");
    const result = await showDefaultForecast(baseState);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("No hay ciudad default");
  });

  test("fetch OK muestra pronóstico", async () => {
    const dates = Array.from({ length: 7 }, (_, i) => `2026-08-${String(i + 1).padStart(2, "0")}`);
    mockFetchJson({
      daily: {
        time: dates,
        temperature_2m_max: [30, 31, 32, 29, 28, 30, 31],
        temperature_2m_min: [20, 21, 22, 19, 18, 20, 21],
        weather_code: [1, 2, 3, 0, 1, 2, 3],
        precipitation_probability_max: [10, 20, 30, 5, 15, 25, 35],
      },
    });
    const spy = mock(() => {});
    console.log = spy;
    const { showDefaultForecast } = await import("../src/actions/getForecast.ts");
    const state: AppState = {
      ...baseState,
      defaultCityId: cityA.id,
      cities: [{ ...cityA }],
    };
    const result = await showDefaultForecast(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Madrid");
  });

  test("fetch fallido muestra error", async () => {
    mockFetchJson({ error: "fail" }, 500);
    const spy = mock(() => {});
    console.log = spy;
    const { showDefaultForecast } = await import("../src/actions/getForecast.ts");
    const state: AppState = {
      ...baseState,
      defaultCityId: cityA.id,
      cities: [{ ...cityA }],
    };
    const result = await showDefaultForecast(state);
    expect(result).toBe("continue");
    const output = spy.mock.calls.map((c) => String(c)).join("\n");
    expect(output).toContain("Error");
  });
});
