import { geminiLanguageName, type LangCode } from "./translations";

const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"];

export type Recipe = {
  title: string;
  description: string;
  servings: string;
  time: string;
  ingredients: { name: string; quantity: string }[];
  steps: string[];
  searchQuery: string;
};

export async function generateRecipe(
  query: string,
  lang: LangCode,
): Promise<Recipe> {
  if (!GEMINI_KEY) {
    throw new Error(
      "Missing EXPO_PUBLIC_GEMINI_API_KEY. Add it in the Secrets pane.",
    );
  }

  const langName = geminiLanguageName(lang);

  const systemInstruction = `You are an elite private chef. The user may write in any language. Always respond in ${langName} (use the user's language for all human-readable fields). Generate exactly one premium, restaurant-quality recipe. Use playful but tasteful emojis sparingly in step text only. Be precise with quantities (metric + imperial when helpful). Steps must be short and actionable.`;

  const prompt = `User request: "${query}"

Return ONLY a single valid JSON object (no markdown, no code fences) with this exact shape:
{
  "title": string,                        // recipe name in ${langName}
  "description": string,                  // 1-sentence elegant description
  "servings": string,                     // e.g. "4 servings"
  "time": string,                         // e.g. "35 min"
  "ingredients": [ { "name": string, "quantity": string } ],   // 6-14 items
  "steps": [ string ],                    // 5-10 short steps, each may start with one emoji
  "searchQuery": string                   // STRICT: 1-3 word ENGLISH dish name only (no adjectives, no flair). Examples: "carbonara", "ramen tonkotsu", "wagyu steak". Used for stock photo lookup so it MUST be the canonical dish noun.
}`;

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      responseMimeType: "application/json",
    },
  });

  let lastErr = "";
  let text: string | undefined;
  let lastStatus = 0;

  for (const model of MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body },
    );
    if (res.ok) {
      const data = await res.json();
      text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) break;
      lastErr = "Empty Gemini response";
      continue;
    }
    lastStatus = res.status;
    lastErr = (await res.text()).slice(0, 200);
    if (res.status !== 429 && res.status !== 503) break;
  }

  if (!text) {
    if (lastStatus === 429) {
      throw new Error(
        "Your Gemini API key is rate-limited. Wait a minute and tap Retry, or enable billing on your Google AI key for higher limits.",
      );
    }
    throw new Error(lastErr || "Gemini failed");
  }

  let parsed: Recipe;
  try {
    parsed = JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Invalid JSON from Gemini");
    parsed = JSON.parse(match[0]);
  }

  if (!parsed.searchQuery) parsed.searchQuery = query;
  return parsed;
}

export type Pairings = {
  wine: { name: string; note: string };
  side: { name: string; note: string };
  dessert: { name: string; note: string };
};

export async function generatePairings(
  recipeTitle: string,
  recipeDescription: string,
  lang: LangCode,
): Promise<Pairings> {
  if (!GEMINI_KEY) throw new Error("Missing Gemini key");

  const langName = geminiLanguageName(lang);
  const systemInstruction = `You are a luxury sommelier and chef. Always respond in ${langName}. Be concise and elegant.`;
  const prompt = `Suggest one perfect pairing for this dish. Dish: "${recipeTitle}" — ${recipeDescription}.
Return ONLY a JSON object (no markdown, no code fences) with this exact shape:
{
  "wine":    { "name": string, "note": string },   // beverage (wine, sake, cocktail, mocktail, tea); note = 1 short sentence
  "side":    { "name": string, "note": string },   // a complementary side dish; note = 1 short sentence
  "dessert": { "name": string, "note": string }    // a closing dessert; note = 1 short sentence
}`;

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
  });

  let text: string | undefined;
  let lastErr = "";
  for (const model of MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body },
    );
    if (res.ok) {
      const data = await res.json();
      text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) break;
      continue;
    }
    lastErr = (await res.text()).slice(0, 200);
    if (res.status !== 429 && res.status !== 503) break;
  }
  if (!text) throw new Error(lastErr || "Pairings unavailable");

  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("Invalid pairings JSON");
    return JSON.parse(m[0]);
  }
}


export type Meal = {
  name: string;
  description: string;
  searchQuery: string;
};

export type MealPlanDay = {
  day: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
};

export type MealPlan = {
  title: string;
  days: MealPlanDay[];
  shoppingList: { category: string; items: string[] }[];
};

export async function generateMealPlan(
  preferences: string,
  lang: LangCode,
): Promise<MealPlan> {
  if (!GEMINI_KEY) throw new Error("Missing Gemini key");
  const langName = geminiLanguageName(lang);

  const systemInstruction = `You are an elite private chef and nutritionist. Always respond in ${langName} for all human-readable text. Be concise and elegant.`;

  const prompt = `Create a luxurious 7-day meal plan based on these preferences: "${preferences || "balanced gourmet"}".

Return ONLY a valid JSON object (no markdown, no code fences) with this exact shape:
{
  "title": string,                                    // a short elegant title for the plan
  "days": [
    {
      "day": string,                                  // "Day 1" through "Day 7" (translated)
      "breakfast": { "name": string, "description": string, "searchQuery": string },
      "lunch":     { "name": string, "description": string, "searchQuery": string },
      "dinner":    { "name": string, "description": string, "searchQuery": string }
    }
  ],                                                  // EXACTLY 7 entries
  "shoppingList": [
    { "category": string, "items": [ string ] }      // e.g. {"category": "Produce", "items": ["2 lemons", "300g spinach"]}
  ]                                                   // 4-7 categories (Produce, Proteins, Dairy, Pantry, Spices, etc.)
}

Rules:
- searchQuery must be 1-3 ENGLISH words ONLY (canonical dish name, no adjectives) — e.g. "shakshuka", "caesar salad", "salmon teriyaki".
- description: 1 short sentence per meal.
- shoppingList must aggregate quantities across all 21 meals (don't list ingredients per meal).
- Variety: avoid repeating the same dish across the week.`;

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.8, responseMimeType: "application/json" },
  });

  let text: string | undefined;
  let lastErr = "";
  for (const model of MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body },
    );
    if (res.ok) {
      const data = await res.json();
      text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) break;
      continue;
    }
    lastErr = (await res.text()).slice(0, 200);
    if (res.status !== 429 && res.status !== 503) break;
  }
  if (!text) throw new Error(lastErr || "Meal plan unavailable");

  let parsed: MealPlan;
  try {
    parsed = JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("Invalid meal plan JSON");
    parsed = JSON.parse(m[0]);
  }
  return parsed;
}
