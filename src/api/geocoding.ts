import type { City } from "../types/City.ts";
import { GEOCODING_URL, SEARCH_LIMIT } from "../utils/constants.ts";

type GeocodeResponse = {
  results?: Array<{
    id: number;
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }>;
};

export async function searchCities(query: string, limit = SEARCH_LIMIT): Promise<City[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: String(limit),
    language: "es",
    format: "json",
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Geocoding error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as GeocodeResponse;
  if (!data.results || data.results.length === 0) return [];

  return data.results.map((r) => ({
    id: `${r.latitude},${r.longitude}`,
    name: r.name,
    country: r.country ?? "",
    ...(r.admin1 ? { admin1: r.admin1 } : {}),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}
