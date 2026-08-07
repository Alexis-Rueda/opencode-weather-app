export type WeatherInfo = {
  emoji: string;
  label: string;
};

const MAP: Record<number, WeatherInfo> = {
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
  return MAP[code] ?? { emoji: "❓", label: "Desconocido" };
}
