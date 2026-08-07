import type { City } from "./City.ts";
import type { Settings } from "./Settings.ts";

export type AppState = Settings & {
  cities: City[];
};
