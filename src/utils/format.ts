import type { City } from "../types/City.ts";
import type { DailyForecast, Unit, Weather } from "../types/Weather.ts";
import { c } from "./colors.ts";
import { WEEKDAYS } from "./constants.ts";

export type WeatherInfo = {
  emoji: string;
  label: string;
};

const WEATHER_CODE_INFO: Record<number, WeatherInfo> = {
  0: { emoji: "☀️", label: "Despejado" },
  1: { emoji: "🌤️", label: "Mayormente despejado" },
  2: { emoji: "⛅", label: "Parcialmente nublado" },
  3: { emoji: "☁️", label: "Nublado" },
  45: { emoji: "🌫️", label: "Niebla" },
  48: { emoji: "🌫️", label: "Niebla escarchada" },
  51: { emoji: "🌦️", label: "Llovizna ligera" },
  53: { emoji: "🌦️", label: "Llovizna moderada" },
  55: { emoji: "🌦️", label: "Llovizna densa" },
  56: { emoji: "🌧️", label: "Llovizna helada ligera" },
  57: { emoji: "🌧️", label: "Llovizna helada densa" },
  61: { emoji: "🌧️", label: "Lluvia ligera" },
  63: { emoji: "🌧️", label: "Lluvia moderada" },
  65: { emoji: "🌧️", label: "Lluvia fuerte" },
  66: { emoji: "🌧️", label: "Lluvia helada ligera" },
  67: { emoji: "🌧️", label: "Lluvia helada fuerte" },
  71: { emoji: "🌨️", label: "Nevada ligera" },
  73: { emoji: "🌨️", label: "Nevada moderada" },
  75: { emoji: "🌨️", label: "Nevada fuerte" },
  77: { emoji: "🌨️", label: "Granos de nieve" },
  80: { emoji: "🌦️", label: "Chubascos ligeros" },
  81: { emoji: "🌦️", label: "Chubascos moderados" },
  82: { emoji: "🌧️", label: "Chubascos fuertes" },
  85: { emoji: "🌨️", label: "Chubascos de nieve ligeros" },
  86: { emoji: "🌨️", label: "Chubascos de nieve fuertes" },
  95: { emoji: "⛈️", label: "Tormenta" },
  96: { emoji: "⛈️", label: "Tormenta con granizo ligero" },
  99: { emoji: "⛈️", label: "Tormenta con granizo fuerte" },
};

export function describeWeather(code: number): WeatherInfo {
  return WEATHER_CODE_INFO[code] ?? { emoji: "❓", label: "Desconocido" };
}

function unitLabel(unit: Unit): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function formatTemperature(unit: Unit): (temp: number) => string {
  return (temp: number) => c.yellow(`${Math.round(temp)}${unitLabel(unit)}`);
}

function formatLocation(city: City): string {
  return city.admin1
    ? `${city.name}, ${city.admin1}, ${city.country}`
    : `${city.name}, ${city.country}`;
}

export function formatCityWeather(city: City, weather: Weather): string {
  const info = describeWeather(weather.weatherCode);
  const render = formatTemperature(weather.unit);
  return `${c.cyan(formatLocation(city))}\n  ${info.emoji} ${info.label} — ${render(weather.temperature)}`;
}

export function formatCityListItem(index: number, city: City): string {
  return `  ${c.dim(String(index))}. ${formatLocation(city)}`;
}

export function formatSearchResult(index: number, city: City): string {
  return `  [${c.dim(String(index))}] ${formatLocation(city)}`;
}

function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  const weekday = WEEKDAYS[date.getUTCDay()];
  return `${weekday} ${d!.toString().padStart(2, "0")}/${m!.toString().padStart(2, "0")}`;
}

export function formatDailyForecast(city: City, days: DailyForecast[], unit: Unit): string {
  const render = formatTemperature(unit);
  const lines = [c.cyan(formatLocation(city)), ""];

  for (const day of days) {
    const info = describeWeather(day.weatherCode);
    const date = formatDateShort(day.date);
    const tempMax = render(day.tempMax);
    const tempMin = render(day.tempMin);
    const precip = day.precipProb > 0 ? c.cyan(`  💧 ${day.precipProb}%`) : "";
    lines.push(`  ${date}  ${info.emoji} ${info.label}  ${tempMax} / ${tempMin}${precip}`);
  }

  return lines.join("\n");
}
