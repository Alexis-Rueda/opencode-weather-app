import type { Unit, Weather, DailyForecast } from "../types.ts";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

type ForecastResponse = {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
};

type DailyForecastResponse = {
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    weather_code?: number[];
    precipitation_probability_max?: number[];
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

export async function getDailyForecast(
  latitude: number,
  longitude: number,
  unit: Unit,
  days = 7,
): Promise<DailyForecast[]> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
    temperature_unit: unit,
    forecast_days: String(days),
    timezone: "auto",
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Forecast error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as DailyForecastResponse;
  const daily = data.daily;
  if (
    !daily ||
    !daily.time ||
    daily.time.length !== days ||
    !daily.temperature_2m_max ||
    !daily.temperature_2m_min ||
    !daily.weather_code ||
    !daily.precipitation_probability_max
  ) {
    throw new Error("Respuesta de forecast incompleta");
  }

  return daily.time.map((date, i) => ({
    date,
    tempMax: daily.temperature_2m_max![i]!,
    tempMin: daily.temperature_2m_min![i]!,
    weatherCode: daily.weather_code![i]!,
    precipProb: daily.precipitation_probability_max![i]!,
  }));
}
