import type { Brand } from "@/types/api.types";

const API_URL = process.env.API_URL ?? "http://localhost:8080";

const TTL_MS = 60_000;
const NEGATIVE_TTL_MS = 10_000;
const MAX_ENTRIES = 1_000; // bound memory: random Host headers must not grow the cache forever

interface Entry {
  brand: Brand | null;
  expiresAt: number;
}

// Per-process cache. With several instances each keeps its own copy (TTL keeps them close).
// Move to Redis when a shared cache is introduced.
const cache = new Map<string, Entry>();

export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}

/**
 * Resolves the brand that serves `host`. Returns null when the host is unknown,
 * and throws when the API itself is unavailable (the caller must not treat that as "unknown site").
 */
export async function resolveBrandByHost(host: string): Promise<Brand | null> {
  const key = normalizeHost(host);
  if (!key) return null;

  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.brand;

  const res = await fetch(`${API_URL}/v1/brands/by-host?host=${encodeURIComponent(key)}`, {
    cache: "no-store",
  });

  let brand: Brand | null;
  if (res.status === 404) {
    brand = null;
  } else if (res.ok) {
    brand = (await res.json()) as Brand;
  } else {
    throw new Error(`tenant lookup failed with status ${res.status}`);
  }

  if (cache.size >= MAX_ENTRIES) cache.clear();
  cache.set(key, { brand, expiresAt: Date.now() + (brand ? TTL_MS : NEGATIVE_TTL_MS) });
  return brand;
}
