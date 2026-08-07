import { describe, expect, test } from "bun:test";
import {
  describeWeather,
  formatTemperature,
  formatCityWeather,
  formatCityListItem,
  formatSearchResult,
  formatDailyForecast,
} from "../src/utils/format.ts";
import type { City } from "../src/types/City.ts";
import type { Weather, DailyForecast } from "../src/types/Weather.ts";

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

describe("describeWeather", () => {
  test("código conocido devuelve emoji y label", () => {
    const result = describeWeather(0);
    expect(result.emoji).toBe("☀️");
    expect(result.label).toBe("Despejado");
  });

  test("código 95 (tormenta)", () => {
    const result = describeWeather(95);
    expect(result.emoji).toBe("⛈️");
    expect(result.label).toBe("Tormenta");
  });

  test("código desconocido devuelve fallback", () => {
    const result = describeWeather(999);
    expect(result.emoji).toBe("❓");
    expect(result.label).toBe("Desconocido");
  });

  test("código -1 (negativo) devuelve fallback", () => {
    const result = describeWeather(-1);
    expect(result.emoji).toBe("❓");
    expect(result.label).toBe("Desconocido");
  });
});

describe("formatTemperature", () => {
  test("celsius redondea y añade °C", () => {
    const render = formatTemperature("celsius");
    const result = render(23.6);
    expect(result).toContain("24°C");
  });

  test("fahrenheit redondea y añade °F", () => {
    const render = formatTemperature("fahrenheit");
    const result = render(74.2);
    expect(result).toContain("74°F");
  });

  test("temperatura 0", () => {
    const render = formatTemperature("celsius");
    expect(render(0)).toContain("0°C");
  });

  test("temperatura negativa", () => {
    const render = formatTemperature("celsius");
    expect(render(-5.7)).toContain("-6°C");
  });
});

describe("formatCityWeather", () => {
  test("contiene nombre, país, temperatura y descripción", () => {
    const weather: Weather = { temperature: 22, weatherCode: 0, unit: "celsius" };
    const result = formatCityWeather(madrid, weather);
    expect(result).toContain("Madrid");
    expect(result).toContain("España");
    expect(result).toContain("Madrid"); // admin1
    expect(result).toContain("22°C");
    expect(result).toContain("Despejado");
  });

  test("sin admin1 muestra solo name, country", () => {
    const weather: Weather = { temperature: 15, weatherCode: 3, unit: "fahrenheit" };
    const result = formatCityWeather(tokyo, weather);
    expect(result).toContain("Tokyo");
    expect(result).toContain("Japón");
    expect(result).not.toContain("Tokyo, Japón,"); // no admin1 extra
  });
});

describe("formatCityListItem", () => {
  test("empieza con índice y contiene ubicación", () => {
    const result = formatCityListItem(1, madrid);
    expect(result).toContain("1");
    expect(result).toContain("Madrid");
    expect(result).toContain("España");
  });

  test("índice alto", () => {
    const result = formatCityListItem(42, tokyo);
    expect(result).toContain("42");
    expect(result).toContain("Tokyo");
  });
});

describe("formatSearchResult", () => {
  test("empieza con índice entre corchetes", () => {
    const result = formatSearchResult(3, madrid);
    expect(result).toContain("3");
    expect(result).toContain("Madrid");
  });
});

describe("formatDailyForecast", () => {
  test("contiene ubicación y cada día formateado", () => {
    const days: DailyForecast[] = [
      { date: "2026-08-07", tempMax: 30, tempMin: 18, weatherCode: 0, precipProb: 0 },
      { date: "2026-08-08", tempMax: 28, tempMin: 17, weatherCode: 61, precipProb: 40 },
    ];
    const result = formatDailyForecast(madrid, days, "celsius");
    expect(result).toContain("Madrid");
    expect(result).toContain("España");
    expect(result).toContain("30°C");
    expect(result).toContain("18°C");
    expect(result).toContain("Despejado");
    expect(result).toContain("Lluvia ligera");
    expect(result).toContain("40%");
  });

  test("día sin precipitación no muestra 💧", () => {
    const days: DailyForecast[] = [
      { date: "2026-08-07", tempMax: 25, tempMin: 15, weatherCode: 1, precipProb: 0 },
    ];
    const result = formatDailyForecast(tokyo, days, "fahrenheit");
    expect(result).not.toContain("💧");
  });

  test("con precipitación muestra 💧", () => {
    const days: DailyForecast[] = [
      { date: "2026-08-07", tempMax: 25, tempMin: 15, weatherCode: 80, precipProb: 75 },
    ];
    const result = formatDailyForecast(tokyo, days, "fahrenheit");
    expect(result).toContain("💧");
    expect(result).toContain("75%");
  });
});
