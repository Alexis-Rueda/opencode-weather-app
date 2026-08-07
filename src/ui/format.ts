import type { City, Weather } from "../types.ts";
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
