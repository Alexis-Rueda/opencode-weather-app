import type { Unit, Weather } from "../types.ts";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

type ForecastResponse = {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
};

export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  unit: Unit,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,weather_code",
    temperature_unit: unit,
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Forecast error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as ForecastResponse;
  const current = data.current;
  if (!current || current.temperature_2m === undefined || current.weather_code === undefined) {
    throw new Error("Respuesta de forecast incompleta");
  }

  return {
    temperature: current.temperature_2m,
    weatherCode: current.weather_code,
    unit,
  };
}
