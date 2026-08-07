import type { Unit } from "./Weather.ts";

export type Settings = {
  defaultCityId: string | null;
  unit: Unit;
};

export const EMPTY_SETTINGS: Settings = {
  defaultCityId: null,
  unit: "celsius",
};
