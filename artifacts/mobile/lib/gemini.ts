import { geminiLanguageName, type LangCode } from "./translations";

const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const MODEL = "gemini-2.0-flash";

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
  "searchQuery": string                   // a 2-4 word ENGLISH dish name suitable for an image search (always English regardless of user language)
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.85,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini error ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");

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
