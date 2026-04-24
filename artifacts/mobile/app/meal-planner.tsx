import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { GoldButton } from "@/components/GoldButton";
import { useI18n } from "@/contexts/I18nContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import { generateMealPlan, type MealPlan } from "@/lib/gemini";
import { searchDishImage } from "@/lib/unsplash";

const PLAN_CACHE_KEY = "grilled.mealPlan.v1";

type CachedPlan = {
  plan: MealPlan;
  images: Record<string, string>;
  createdAt: number;
  preferences: string;
};

async function loadCachedPlan(): Promise<CachedPlan | null> {
  try {
    const raw = await AsyncStorage.getItem(PLAN_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedPlan) : null;
  } catch {
    return null;
  }
}

async function saveCachedPlan(p: CachedPlan) {
  try {
    await AsyncStorage.setItem(PLAN_CACHE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

export default function MealPlannerScreen() {
  const c = useColors();
  const { lang } = useI18n();
  const { tier } = useSubscription();
  const insets = useSafeAreaInsets();

  const [preferences, setPreferences] = useState("");
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [images, setImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"days" | "shopping">("days");

  useEffect(() => {
    (async () => {
      const cached = await loadCachedPlan();
      if (cached) {
        setPlan(cached.plan);
        setImages(cached.images);
        setPreferences(cached.preferences);
      }
    })();
  }, []);

  const isPro = tier === "pro";

  const buildPlan = async () => {
    setErr(null);
    setLoading(true);
    try {
      const newPlan = await generateMealPlan(preferences.trim(), lang);
      setPlan(newPlan);
      const allMeals: { key: string; q: string }[] = [];
      for (const d of newPlan.days) {
        for (const slot of ["breakfast", "lunch", "dinner"] as const) {
          const m = d[slot];
          allMeals.push({ key: m.name, q: m.searchQuery || m.name });
        }
      }
      const imgs: Record<string, string> = {};
      const results = await Promise.all(
        allMeals.map((m) => searchDishImage(m.q).catch(() => "")),
      );
      allMeals.forEach((m, i) => {
        if (results[i]) imgs[m.key] = results[i];
      });
      setImages(imgs);
      await saveCachedPlan({
        plan: newPlan,
        images: imgs,
        createdAt: Date.now(),
        preferences: preferences.trim(),
      });
    } catch (e: any) {
      setErr(e?.message ?? "Could not build plan");
    } finally {
      setLoading(false);
    }
  };

  if (!isPro) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <LinearGradient
          colors={["#1a1410", "#0a0a0a"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
        />
        <View
          style={{
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 12),
          }}
        >
          <Header onBack={() => router.back()} c={c} />
        </View>
        <View style={styles.lockWrap}>
          <View style={[styles.lockBadge, { borderColor: c.gold }]}>
            <Feather name="lock" size={28} color={c.gold} />
          </View>
          <Text style={[styles.lockTitle, { color: c.foreground }]}>
            Meal Planner is a Pro feature
          </Text>
          <Text style={[styles.lockSub, { color: c.mutedForeground }]}>
            Unlock 7-day curated meal plans, auto-generated shopping lists, and
            unlimited recipes.
          </Text>
          <GoldButton
            label="Upgrade to Pro"
            onPress={() => router.replace("/paywall")}
            style={{ marginTop: 24, alignSelf: "stretch" }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <LinearGradient
        colors={["#1a1410", "#0a0a0a"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
      />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 12),
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Header onBack={() => router.back()} c={c} />

        <View style={{ paddingHorizontal: 22 }}>
          <Text style={[styles.titleBig, { color: c.foreground }]}>
            7-Day Meal Plan
          </Text>
          <Text style={[styles.subtle, { color: c.mutedForeground }]}>
            Curated by your AI chef. Personalize, generate, cook all week.
          </Text>
        </View>

        <GlassCard style={styles.card} radius={20}>
          <View style={styles.searchRow}>
            <Feather name="sliders" size={16} color={c.gold} />
            <TextInput
              value={preferences}
              onChangeText={setPreferences}
              placeholder="e.g. high-protein, vegetarian, mediterranean…"
              placeholderTextColor={c.mutedForeground}
              style={[styles.input, { color: c.foreground }]}
              onSubmitEditing={buildPlan}
              returnKeyType="go"
            />
          </View>
          <GoldButton
            label={plan ? "Regenerate plan" : "Generate plan"}
            onPress={buildPlan}
            style={{ marginTop: 14 }}
            disabled={loading}
          />
          {err ? (
            <Text style={[styles.err, { color: "#e0728c" }]}>{err}</Text>
          ) : null}
        </GlassCard>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={c.gold} />
            <Text style={[styles.loadingText, { color: c.mutedForeground }]}>
              Curating 21 dishes & shopping list…
            </Text>
          </View>
        ) : plan ? (
          <>
            <View style={styles.tabsRow}>
              {(["days", "shopping"] as const).map((tab) => (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tab,
                    {
                      borderColor: activeTab === tab ? c.gold : "rgba(212,175,55,0.18)",
                      backgroundColor:
                        activeTab === tab ? "rgba(212,175,55,0.10)" : "transparent",
                    },
                  ]}
                >
                  <Feather
                    name={tab === "days" ? "calendar" : "shopping-bag"}
                    size={13}
                    color={activeTab === tab ? c.gold : c.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.tabText,
                      { color: activeTab === tab ? c.gold : c.mutedForeground },
                    ]}
                  >
                    {tab === "days" ? "7 Days" : "Shopping List"}
                  </Text>
                </Pressable>
              ))}
            </View>

            {activeTab === "days" ? (
              <View style={{ paddingHorizontal: 20, gap: 18 }}>
                {plan.days.map((d, di) => (
                  <View key={di}>
                    <Text style={[styles.dayLabel, { color: c.gold }]}>
                      {d.day}
                    </Text>
                    {(["breakfast", "lunch", "dinner"] as const).map((slot) => {
                      const meal = d[slot];
                      const img = images[meal.name];
                      return (
                        <Pressable
                          key={slot}
                          onPress={() =>
                            router.push({
                              pathname: "/recipe",
                              params: { q: meal.searchQuery || meal.name },
                            })
                          }
                          style={({ pressed }) => [
                            styles.mealCard,
                            { borderColor: c.border, opacity: pressed ? 0.85 : 1 },
                          ]}
                        >
                          <View style={styles.mealImageWrap}>
                            {img ? (
                              <Image
                                source={{ uri: img }}
                                style={StyleSheet.absoluteFill}
                                contentFit="cover"
                              />
                            ) : (
                              <View
                                style={[
                                  StyleSheet.absoluteFill,
                                  { backgroundColor: "#1a1410" },
                                ]}
                              />
                            )}
                            <LinearGradient
                              colors={["transparent", "rgba(0,0,0,0.55)"]}
                              style={StyleSheet.absoluteFill}
                              start={{ x: 0, y: 0.4 }}
                              end={{ x: 0, y: 1 }}
                            />
                          </View>
                          <View style={styles.mealBody}>
                            <Text style={[styles.slotLabel, { color: c.gold }]}>
                              {slot.toUpperCase()}
                            </Text>
                            <Text
                              style={[styles.mealName, { color: c.foreground }]}
                              numberOfLines={1}
                            >
                              {meal.name}
                            </Text>
                            <Text
                              style={[styles.mealDesc, { color: c.mutedForeground }]}
                              numberOfLines={2}
                            >
                              {meal.description}
                            </Text>
                            <View style={styles.cookRow}>
                              <Text style={[styles.cookText, { color: c.gold }]}>
                                Cook this
                              </Text>
                              <Feather
                                name="arrow-right"
                                size={12}
                                color={c.gold}
                              />
                            </View>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
            ) : (
              <View style={{ paddingHorizontal: 20, gap: 14 }}>
                {plan.shoppingList.map((cat, i) => (
                  <GlassCard key={i} style={styles.shopCard}>
                    <Text style={[styles.shopCategory, { color: c.gold }]}>
                      {cat.category}
                    </Text>
                    {cat.items.map((it, j) => (
                      <View key={j} style={styles.shopItemRow}>
                        <Feather name="circle" size={6} color={c.gold} />
                        <Text style={[styles.shopItem, { color: c.foreground }]}>
                          {it}
                        </Text>
                      </View>
                    ))}
                  </GlassCard>
                ))}
              </View>
            )}
          </>
        ) : (
          <View style={{ paddingHorizontal: 22, marginTop: 12 }}>
            <Text style={[styles.subtle, { color: c.mutedForeground }]}>
              Tap "Generate plan" to get 21 chef-curated meals + a complete
              shopping list.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Header({ onBack, c }: { onBack: () => void; c: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12}>
        <Feather name="chevron-left" size={26} color={c.gold} />
      </Pressable>
      <Text style={[styles.headerTitle, { color: c.gold }]}>MEAL PLANNER</Text>
      <View style={{ width: 26 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 3,
  },
  titleBig: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 30,
    marginTop: 8,
  },
  subtle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  card: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 18,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(212,175,55,0.18)",
  },
  input: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    padding: 0,
  },
  err: {
    marginTop: 10,
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textAlign: "center",
  },
  loadingWrap: {
    paddingTop: 50,
    alignItems: "center",
    gap: 14,
  },
  loadingText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 16,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 100,
    borderWidth: 1,
  },
  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.6,
  },
  dayLabel: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 18,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  mealCard: {
    flexDirection: "row",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255,255,255,0.03)",
    marginBottom: 10,
    minHeight: 110,
  },
  mealImageWrap: {
    width: 110,
    backgroundColor: "#1a1410",
  },
  mealBody: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  slotLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  mealName: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 15,
    lineHeight: 19,
  },
  mealDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  cookRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  cookText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.4,
  },
  shopCard: {
    padding: 16,
  },
  shopCategory: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 16,
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  shopItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  shopItem: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  lockWrap: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 60,
    alignItems: "center",
  },
  lockBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  lockTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    textAlign: "center",
  },
  lockSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 12,
  },
});
