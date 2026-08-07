import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach } from "bun:test";

let originalFetch: typeof globalThis.fetch | undefined;

export async function tmpConfigDir(): Promise<string> {
  return mkdtemp(join(tmpdir(), "weather-test-"));
}

export async function removeTmpDir(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
}

export function mockFetch(handler: (url: string, init?: RequestInit) => Response): void {
  originalFetch ??= globalThis.fetch;
  globalThis.fetch = ((url: string, init?: RequestInit) => {
    return Promise.resolve(handler(url, init)) as Promise<Response>;
  }) as typeof globalThis.fetch;
}

export function mockFetchJson(json: unknown, status = 200): void {
  mockFetch(() => {
    return new Response(JSON.stringify(json), {
      status,
      statusText: status === 200 ? "OK" : "Error",
      headers: { "Content-Type": "application/json" },
    });
  });
}

export function mockFetchError(status: number, statusText: string): void {
  mockFetch(() => new Response(null, { status, statusText }));
}

export function restoreFetch(): void {
  if (originalFetch) {
    globalThis.fetch = originalFetch;
    originalFetch = undefined;
  }
}

afterEach(() => {
  restoreFetch();
});
