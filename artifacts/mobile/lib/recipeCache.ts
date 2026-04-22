import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Recipe } from "./gemini";
import type { LangCode } from "./translations";

const KEY = "grilled.recipeCache.v1";
const MAX_ENTRIES = 60;
const TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

type Entry = {
  q: string;
  lang: LangCode;
  recipe: Recipe;
  imageUrl: string;
  ts: number;
};

function normalize(q: string) {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

async function readAll(): Promise<Entry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Entry[];
    const now = Date.now();
    return arr.filter((e) => now - e.ts < TTL_MS);
  } catch {
    return [];
  }
}

async function writeAll(entries: Entry[]) {
  try {
    const trimmed = entries.slice(0, MAX_ENTRIES);
    await AsyncStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}

export async function getCached(
  q: string,
  lang: LangCode,
): Promise<{ recipe: Recipe; imageUrl: string } | null> {
  const all = await readAll();
  const nq = normalize(q);
  const hit = all.find((e) => e.lang === lang && normalize(e.q) === nq);
  if (!hit) return null;
  return { recipe: hit.recipe, imageUrl: hit.imageUrl };
}

export async function putCached(
  q: string,
  lang: LangCode,
  recipe: Recipe,
  imageUrl: string,
) {
  const all = await readAll();
  const nq = normalize(q);
  const filtered = all.filter(
    (e) => !(e.lang === lang && normalize(e.q) === nq),
  );
  filtered.unshift({ q, lang, recipe, imageUrl, ts: Date.now() });
  await writeAll(filtered);
}
