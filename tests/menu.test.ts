import { describe, expect, test } from "bun:test";
import { MENU_OPTIONS, renderMenu } from "../src/presentation/menu.ts";
import type { AppState } from "../src/types/AppState.ts";

const baseState: AppState = {
  defaultCityId: null,
  unit: "celsius",
  cities: [],
};

describe("MENU_OPTIONS", () => {
  test("contiene 9 opciones", () => {
    expect(MENU_OPTIONS).toHaveLength(9);
  });

  test("las keys van de '1' a '9'", () => {
    const keys = MENU_OPTIONS.map((o) => o.key);
    expect(keys).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);
  });

  test("opción 9 es Salir", () => {
    expect(MENU_OPTIONS[8]!.label).toBe("Salir");
  });

  test("todas las opciones tienen label", () => {
    for (const option of MENU_OPTIONS) {
      expect(option.label).toBeTruthy();
    }
  });
});

describe("renderMenu", () => {
  test("contiene el banner", () => {
    const output = renderMenu(baseState);
    expect(output).toContain("WEATHER CLI");
  });

  test("contiene el separador", () => {
    const output = renderMenu(baseState);
    expect(output).toContain("═");
  });

  test("contiene todas las opciones del menú", () => {
    const output = renderMenu(baseState);
    for (const option of MENU_OPTIONS) {
      expect(output).toContain(`${option.key}. ${option.label}`);
    }
  });

  test("ciudades vacías muestra (0) en opción 2", () => {
    const output = renderMenu(baseState);
    expect(output).toContain("(0)");
  });

  test("con ciudades muestra count en opción 2", () => {
    const state: AppState = {
      ...baseState,
      cities: [
        { id: "1", name: "A", country: "X", latitude: 0, longitude: 0 },
        { id: "2", name: "B", country: "Y", latitude: 0, longitude: 0 },
      ],
    };
    const output = renderMenu(state);
    expect(output).toContain("(2)");
  });

  test("unit celsius muestra °C en opción 8", () => {
    const output = renderMenu(baseState);
    expect(output).toContain("°C");
  });

  test("unit fahrenheit muestra °F en opción 8", () => {
    const state: AppState = { ...baseState, unit: "fahrenheit" };
    const output = renderMenu(state);
    expect(output).toContain("°F");
  });

  test("contiene prompt de selección", () => {
    const output = renderMenu(baseState);
    expect(output).toContain("Selecciona una opción");
  });
});
