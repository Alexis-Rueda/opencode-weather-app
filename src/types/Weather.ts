export type Unit = "celsius" | "fahrenheit";

export type Weather = {
  temperature: number;
  weatherCode: number;
  unit: Unit;
};

export type DailyForecast = {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipProb: number;
};
