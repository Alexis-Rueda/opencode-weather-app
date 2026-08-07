import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { CONFIG_DIR_NAME } from "../utils/constants.ts";

export function configDir(): string {
  const home = process.env.HOME ?? process.env.USERPROFILE ?? homedir();
  return join(home, ".config", CONFIG_DIR_NAME);
}

export function configFilePath(filename: string): string {
  return join(configDir(), filename);
}

export async function ensureConfigDir(): Promise<void> {
  await mkdir(configDir(), { recursive: true });
}
