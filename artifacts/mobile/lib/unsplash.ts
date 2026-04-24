import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY;

const FALLBACKS = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200",
];

const CACHE_KEY = "grilled.dishImages.v2";
const MAX_CACHE = 200;

type DishImageCache = Record<string, string>;

async function getCache(): Promise<DishImageCache> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as DishImageCache) : {};
  } catch {
    return {};
  }
}

async function saveCache(cache: DishImageCache) {
  try {
    const keys = Object.keys(cache);
    if (keys.length > MAX_CACHE) {
      for (const k of keys.slice(0, keys.length - MAX_CACHE)) delete cache[k];
    }
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

function normalizeKey(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function cleanQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\b(recipe|dish|food|plated|gourmet|premium|luxury|delicious|fresh|homemade|easy|quick|best|simple|tasty)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchDishImage(query: string): Promise<string> {
  const key = normalizeKey(query);
  if (!key) return FALLBACKS[0];

  const cache = await getCache();
  if (cache[key]) return cache[key];

  if (!KEY) {
    const url = FALLBACKS[hashString(key) % FALLBACKS.length];
    cache[key] = url;
    await saveCache(cache);
    return url;
  }

  try {
    const cleaned = cleanQuery(query) || query;
    const res = await fetch(
      `https://api.unsplash.com/search/photos?per_page=10&orientation=landscape&content_filter=high&query=${encodeURIComponent(cleaned)}`,
      { headers: { Authorization: `Client-ID ${KEY}` } },
    );
    if (!res.ok) throw new Error(`Unsplash ${res.status}`);
    const data = await res.json();
    const results: Array<{ urls?: { regular?: string; full?: string } }> =
      data?.results ?? [];
    if (!results.length) throw new Error("no results");

    const idx = hashString(key) % Math.min(results.length, 5);
    const url =
      results[idx]?.urls?.regular ??
      results[idx]?.urls?.full ??
      results[0]?.urls?.regular ??
      FALLBACKS[0];

    cache[key] = url;
    await saveCache(cache);
    return url;
  } catch {
    const url = FALLBACKS[hashString(key) % FALLBACKS.length];
    cache[key] = url;
    await saveCache(cache);
    return url;
  }
}
