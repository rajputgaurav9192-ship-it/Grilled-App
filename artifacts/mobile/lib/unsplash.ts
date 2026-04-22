const KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY;

const FALLBACKS = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200",
];

export async function searchDishImage(query: string): Promise<string> {
  if (!KEY) {
    return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  }
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?per_page=1&orientation=landscape&query=${encodeURIComponent(
        query + " food plated",
      )}`,
      { headers: { Authorization: `Client-ID ${KEY}` } },
    );
    if (!res.ok) throw new Error(`Unsplash ${res.status}`);
    const data = await res.json();
    const url: string | undefined =
      data?.results?.[0]?.urls?.regular ?? data?.results?.[0]?.urls?.full;
    return url ?? FALLBACKS[0];
  } catch {
    return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  }
}
