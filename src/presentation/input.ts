import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = createInterface({ input: stdin, output: stdout });

export function prompt(question: string): Promise<string> {
  return rl.question(question);
}

export function parseIndex(raw: string, max: number): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (n < 1 || n > max) return null;
  return n;
}

export function closeInput(): void {
  rl.close();
}
