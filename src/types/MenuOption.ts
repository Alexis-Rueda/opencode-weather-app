import type { AppState } from "./AppState.ts";

export type MenuOption = {
  key: string;
  label: string;
  suffix?: (state: AppState) => string;
};

export type ActionResult = "continue" | "exit";
