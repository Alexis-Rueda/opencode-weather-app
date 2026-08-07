export type Unit = "celsius" | "fahrenheit";

export type City = {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};

export type Weather = {
  temperature: number;
  weatherCode: number;
  unit: Unit;
};

export type AppState = {
  defaultCityId: string | null;
  cities: City[];
  unit: Unit;
};

export type DailyForecast = {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipProb: number;
};

export const EMPTY_STATE: AppState = {
  defaultCityId: null,
  cities: [],
  unit: "celsius",
};
