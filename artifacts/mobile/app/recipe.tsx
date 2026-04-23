import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { GoldButton } from "@/components/GoldButton";
import { useI18n } from "@/contexts/I18nContext";
import { useSavedRecipes } from "@/contexts/SavedRecipesContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import { generatePairings, generateRecipe, type Pairings, type Recipe } from "@/lib/gemini";
import { getCached, putCached } from "@/lib/recipeCache";
import { searchDishImage } from "@/lib/unsplash";

import AsyncStorage from "@react-native-async-storage/async-storage";

const PAIRING_CACHE_KEY = "grilled.pairings.v1";

async function getPairingsCached(key: string): Promise<Pairings | null> {
  try {
    const raw = await AsyncStorage.getItem(PAIRING_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, Pairings>;
    return map[key] ?? null;
  } catch {
    return null;
  }
}

async function putPairingsCached(key: string, p: Pairings) {
  try {
    const raw = await AsyncStorage.getItem(PAIRING_CACHE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, Pairings>) : {};
    map[key] = p;
    const keys = Object.keys(map);
    if (keys.length > 80) {
      for (const k of keys.slice(0, keys.length - 80)) delete map[k];
    }
    await AsyncStorage.setItem(PAIRING_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export default function RecipeScreen() {
  const c = useColors();
  const { t, lang } = useI18n();
  const { recordGeneration } = useSubscription();
  const { save, recipes: saved } = useSavedRecipes();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; savedId?: string }>();

  const initialSaved = useMemo(
    () => (params.savedId ? saved.find((r) => r.id === params.savedId) : undefined),
    [params.savedId, saved],
  );

  const [recipe, setRecipe] = useState<Recipe | null>(initialSaved ?? null);
  const [imageUrl, setImageUrl] = useState<string>(initialSaved?.imageUrl ?? "");
  const [loading, setLoading] = useState(!initialSaved && Boolean(params.q));
  const [err, setErr] = useState<string | null>(null);
  const [didSave, setDidSave] = useState(Boolean(initialSaved));
  const [pairings, setPairings] = useState<Pairings | null>(null);
  const [pairingsLoading, setPairingsLoading] = useState(false);
  const [pairingsErr, setPairingsErr] = useState<string | null>(null);

  const loadPairings = async (r: Recipe) => {
    setPairingsErr(null);
    const key = `${lang}::${r.title.toLowerCase().trim()}`;
    const cached = await getPairingsCached(key);
    if (cached) {
      setPairings(cached);
      return;
    }
    setPairingsLoading(true);
    try {
      const p = await generatePairings(r.title, r.description, lang);
      setPairings(p);
      await putPairingsCached(key, p);
    } catch (e: any) {
      setPairingsErr(e?.message ?? "Pairings unavailable");
    } finally {
      setPairingsLoading(false);
    }
  };

  useEffect(() => {
    if (recipe) loadPairings(recipe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe?.title]);

  useEffect(() => {
    if (initialSaved) return;
    const q = params.q;
    if (!q) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const cached = await getCached(q, lang);
        if (cached) {
          if (cancelled) return;
          setRecipe(cached.recipe);
          setImageUrl(cached.imageUrl);
          setLoading(false);
          return;
        }
        const r = await generateRecipe(q, lang);
        if (cancelled) return;
        setRecipe(r);
        const img = await searchDishImage(r.searchQuery || q);
        if (cancelled) return;
        setImageUrl(img);
        await recordGeneration();
        await putCached(q, lang, r, img);
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? t("error"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.q]);

  const handleSave = async () => {
    if (!recipe || didSave) return;
    await save({ ...recipe, imageUrl });
    setDidSave(true);
  };

  const retry = () => {
    if (!params.q) return;
    setRecipe(null);
    setImageUrl("");
    setErr(null);
    setLoading(true);
    (async () => {
      try {
        const r = await generateRecipe(params.q!, lang);
        setRecipe(r);
        const img = await searchDishImage(r.searchQuery || params.q!);
        setImageUrl(img);
        await recordGeneration();
        await putCached(params.q!, lang, r, img);
      } catch (e: any) {
        setErr(e?.message ?? t("error"));
      } finally {
        setLoading(false);
      }
    })();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {/* Floating back button */}
      <Pressable
        onPress={() => router.back()}
        style={[
          styles.backBtn,
          {
            top: insets.top + 12,
            backgroundColor: "rgba(10,10,10,0.55)",
            borderColor: c.glassBorder,
          },
        ]}
      >
        <Feather name="chevron-left" size={22} color={c.gold} />
      </Pressable>

      {loading ? (
        <View style={[styles.loadingWrap, { backgroundColor: c.background }]}>
          <ActivityIndicator size="large" color={c.gold} />
          <Text style={[styles.loadingText, { color: c.mutedForeground }]}>
            {t("generating")}
          </Text>
        </View>
      ) : err ? (
        <View style={[styles.loadingWrap, { backgroundColor: c.background, paddingHorizontal: 32 }]}>
          <Feather name="alert-triangle" size={36} color={c.destructive} />
          <Text style={[styles.errText, { color: c.foreground }]}>{err}</Text>
          <GoldButton label={t("retry")} onPress={retry} variant="outline" style={{ marginTop: 12, alignSelf: "stretch" }} />
        </View>
      ) : recipe ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
          <View style={styles.heroWrap}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={350}
              />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: c.card }]} />
            )}
            <LinearGradient
              colors={["rgba(0,0,0,0.55)", "transparent", "rgba(10,10,10,1)"]}
              style={StyleSheet.absoluteFill}
              locations={[0, 0.45, 1]}
            />
            <View style={[styles.heroContent, { paddingBottom: 24 }]}>
              <Text style={[styles.heroTitle]} numberOfLines={3}>
                {recipe.title}
              </Text>
              <Text style={[styles.heroDesc]} numberOfLines={3}>
                {recipe.description}
              </Text>
              <View style={styles.metaRow}>
                <View style={[styles.metaPill, { borderColor: c.glassBorder, backgroundColor: "rgba(10,10,10,0.55)" }]}>
                  <Feather name="clock" size={12} color={c.gold} />
                  <Text style={[styles.metaText, { color: c.foreground }]}>{recipe.time}</Text>
                </View>
                <View style={[styles.metaPill, { borderColor: c.glassBorder, backgroundColor: "rgba(10,10,10,0.55)" }]}>
                  <Feather name="users" size={12} color={c.gold} />
                  <Text style={[styles.metaText, { color: c.foreground }]}>{recipe.servings}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Body */}
          <View style={{ paddingHorizontal: 22, paddingTop: 8 }}>
            <Text style={[styles.section, { color: c.gold }]}>{t("ingredients")}</Text>
            <GlassCard style={styles.bodyCard}>
              {recipe.ingredients.map((ing, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.ingRow,
                    idx < recipe.ingredients.length - 1
                      ? { borderBottomColor: c.border, borderBottomWidth: StyleSheet.hairlineWidth }
                      : null,
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: c.gold }]} />
                  <Text style={[styles.ingName, { color: c.foreground }]}>{ing.name}</Text>
                  <Text style={[styles.ingQty, { color: c.mutedForeground }]}>{ing.quantity}</Text>
                </View>
              ))}
            </GlassCard>

            <Text style={[styles.section, { color: c.gold, marginTop: 28 }]}>{t("steps")}</Text>
            <View style={{ gap: 12 }}>
              {recipe.steps.map((step, idx) => (
                <GlassCard key={idx} style={styles.stepCard}>
                  <Text style={[styles.stepNum, { color: c.gold }]}>
                    {String(idx + 1).padStart(2, "0")}
                  </Text>
                  <Text style={[styles.stepText, { color: c.foreground }]}>{step}</Text>
                </GlassCard>
              ))}
            </View>

            <Text style={[styles.section, { color: c.gold, marginTop: 28 }]}>
              Pairings
            </Text>
            {pairingsLoading ? (
              <GlassCard style={[styles.pairCard, { alignItems: "center" }]}>
                <ActivityIndicator size="small" color={c.gold} />
                <Text style={[styles.pairLoading, { color: c.mutedForeground }]}>
                  Curating pairings…
                </Text>
              </GlassCard>
            ) : pairingsErr ? (
              <GlassCard style={styles.pairCard}>
                <Text style={[styles.pairLoading, { color: c.mutedForeground }]}>
                  {pairingsErr}
                </Text>
                <Pressable
                  onPress={() => recipe && loadPairings(recipe)}
                  style={{ marginTop: 8 }}
                >
                  <Text style={[styles.pairRetry, { color: c.gold }]}>
                    Try again
                  </Text>
                </Pressable>
              </GlassCard>
            ) : pairings ? (
              <View style={{ gap: 10 }}>
                {[
                  { icon: "wine" as const, label: "Drink", item: pairings.wine },
                  { icon: "side" as const, label: "Side", item: pairings.side },
                  { icon: "dessert" as const, label: "Dessert", item: pairings.dessert },
                ].map((p) => (
                  <GlassCard key={p.label} style={styles.pairCard}>
                    <View style={[styles.pairIconWrap, { borderColor: c.gold }]}>
                      <Feather
                        name={
                          p.icon === "wine"
                            ? "droplet"
                            : p.icon === "side"
                              ? "circle"
                              : "gift"
                        }
                        size={16}
                        color={c.gold}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pairLabel, { color: c.gold }]}>
                        {p.label}
                      </Text>
                      <Text style={[styles.pairName, { color: c.foreground }]}>
                        {p.item.name}
                      </Text>
                      <Text style={[styles.pairNote, { color: c.mutedForeground }]}>
                        {p.item.note}
                      </Text>
                    </View>
                  </GlassCard>
                ))}
              </View>
            ) : null}

            {!initialSaved && (
              <GoldButton
                label={didSave ? t("saved_ok") : t("save")}
                onPress={handleSave}
                style={{ marginTop: 28 }}
                disabled={didSave}
              />
            )}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    position: "absolute",
    left: 18,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  loadingText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    letterSpacing: 0.4,
  },
  errText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    textAlign: "center",
  },
  heroWrap: {
    height: 420,
    backgroundColor: "#111",
  },
  heroContent: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 22,
    gap: 8,
  },
  heroTitle: {
    color: "#f5f1e8",
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: 0.3,
  },
  heroDesc: {
    color: "#d6cfbe",
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  metaRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metaText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  section: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 20,
    marginTop: 28,
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  bodyCard: { padding: 4 },
  ingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  ingName: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 14 },
  ingQty: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  stepCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 16,
  },
  stepNum: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 22,
    minWidth: 32,
  },
  stepText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
  },
  pairCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 14,
  },
  pairIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pairLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  pairName: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 16,
    lineHeight: 20,
  },
  pairNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  pairLoading: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 8,
  },
  pairRetry: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
