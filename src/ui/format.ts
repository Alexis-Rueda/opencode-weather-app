import type { City, Weather, DailyForecast, Unit } from "../types.ts";
import { c } from "./colors.ts";
import { describeWeather } from "../services/weatherCodes.ts";

function unitLabel(unit: Weather["unit"]): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function formatTemperature(unit: Weather["unit"]): (temp: number) => string {
  return (temp: number) => c.yellow(`${Math.round(temp)}${unitLabel(unit)}`);
}

export function formatCityWeather(city: City, weather: Weather): string {
  const info = describeWeather(weather.weatherCode);
  const render = formatTemperature(weather.unit);
  const location = city.admin1
    ? `${city.name}, ${city.admin1}, ${city.country}`
    : `${city.name}, ${city.country}`;
  return `${c.cyan(location)}\n  ${info.emoji} ${info.label} — ${render(weather.temperature)}`;
}

export function formatCityListItem(index: number, city: City): string {
  const location = city.admin1
    ? `${city.name}, ${city.admin1}, ${city.country}`
    : `${city.name}, ${city.country}`;
  return `  ${c.dim(String(index))}. ${location}`;
}

export function formatSearchResult(index: number, city: City): string {
  const location = city.admin1
    ? `${city.name}, ${city.admin1}, ${city.country}`
    : `${city.name}, ${city.country}`;
  return `  [${c.dim(String(index))}] ${location}`;
}

const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  const weekday = WEEKDAYS[date.getUTCDay()];
  return `${weekday} ${d!.toString().padStart(2, "0")}/${m!.toString().padStart(2, "0")}`;
}

export function formatDailyForecast(city: City, days: DailyForecast[], unit: Unit): string {
  const location = city.admin1
    ? `${city.name}, ${city.admin1}, ${city.country}`
    : `${city.name}, ${city.country}`;
  const render = formatTemperature(unit);
  const lines = [c.cyan(location), ""];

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
