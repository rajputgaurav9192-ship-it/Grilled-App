import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryPill, type Category } from "@/components/CategoryPill";
import { GlassCard } from "@/components/GlassCard";
import { GoldButton } from "@/components/GoldButton";
import { RecipeCard } from "@/components/RecipeCard";
import { useI18n } from "@/contexts/I18nContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import { CATEGORY_DISHES } from "@/lib/categoryDishes";

const HERO_IMAGES = [
  require("@/assets/images/hero-1.png"),
  require("@/assets/images/hero-2.png"),
  require("@/assets/images/hero-3.png"),
];

export default function HomeScreen() {
  const c = useColors();
  const { t } = useI18n();
  const { tier, todayCount, dailyLimit, canGenerate } = useSubscription();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const categories: Category[] = useMemo(
    () => [
      { key: "spicy", label: t("spicy"), icon: "zap" },
      { key: "sweet", label: t("sweet"), icon: "heart" },
      { key: "vegan", label: t("vegan"), icon: "feather" },
      { key: "comfort", label: t("comfort"), icon: "coffee" },
      { key: "italian", label: t("italian"), icon: "circle" },
      { key: "asian", label: t("asian"), icon: "moon" },
      { key: "healthy", label: t("healthy"), icon: "activity" },
      { key: "dessert", label: t("dessert"), icon: "gift" },
      { key: "breakfast", label: t("breakfast"), icon: "sun" },
      { key: "grill", label: t("grill"), icon: "thermometer" },
    ],
    [t],
  );

  const submit = () => {
    let q = query.trim();
    if (activeCat && !q) q = activeCat;
    if (activeCat && q) q = `${activeCat} ${q}`;
    if (!q) return;
    if (!canGenerate) {
      router.push("/paywall");
      return;
    }
    router.push({ pathname: "/recipe", params: { q } });
  };

  const goldRemaining = dailyLimit - todayCount;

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
          paddingBottom: insets.bottom + 110,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.brand, { color: c.gold }]}>GRILLED</Text>
            <Text style={[styles.tag, { color: c.mutedForeground }]}>{t("tagline")}</Text>
          </View>
          <Pressable
            onPress={() => router.push("/paywall")}
            style={({ pressed }) => [
              styles.proBadge,
              { borderColor: c.gold, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="award" size={12} color={c.gold} />
            <Text style={[styles.proBadgeText, { color: c.gold }]}>
              {tier === "pro" ? t("pro") : t("upgrade")}
            </Text>
          </Pressable>
        </View>

        {/* Search */}
        <GlassCard style={styles.searchCard} radius={20}>
          <View style={styles.searchRow}>
            <Feather name="search" size={18} color={c.gold} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={submit}
              returnKeyType="search"
              placeholder={t("searchPlaceholder")}
              placeholderTextColor={c.mutedForeground}
              style={[styles.input, { color: c.foreground }]}
            />
          </View>
          <GoldButton label={t("generate")} onPress={submit} style={{ marginTop: 14 }} />
          {tier !== "pro" && (
            <Text style={[styles.usage, { color: c.mutedForeground }]}>
              {goldRemaining > 0
                ? `${t("dailyUsage")}: ${todayCount} / ${dailyLimit}`
                : t("limitReached")}
            </Text>
          )}
        </GlassCard>

        {/* Meal Planner CTA */}
        <Pressable
          onPress={() => router.push("/meal-planner")}
          style={({ pressed }) => [
            styles.plannerCta,
            { borderColor: c.gold, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.plannerIcon}>
            <Feather name="calendar" size={18} color={c.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.plannerTitle, { color: c.foreground }]}>
              7-Day Meal Planner
            </Text>
            <Text style={[styles.plannerSub, { color: c.mutedForeground }]}>
              {tier === "pro"
                ? "Curate a full week of meals with shopping list"
                : "Pro feature · Plan a week of meals at once"}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={c.gold} />
        </Pressable>

        {/* Categories */}
        <Text style={[styles.section, { color: c.foreground }]}>{t("categories")}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
        >
          {categories.map((cat) => (
            <CategoryPill
              key={cat.key}
              category={cat}
              active={activeCat === cat.key}
              onPress={() => setActiveCat(activeCat === cat.key ? null : cat.key)}
            />
          ))}
        </ScrollView>

        {/* Featured cards OR Category dishes */}
        {activeCat && CATEGORY_DISHES[activeCat] ? (
          <>
            <View style={styles.sectionRow}>
              <Text style={[styles.section, styles.sectionInline, { color: c.foreground }]}>
                {(categories.find((cc) => cc.key === activeCat)?.label) ?? ""} · Picks
              </Text>
              <Pressable onPress={() => setActiveCat(null)}>
                <Text style={[styles.clearLink, { color: c.gold }]}>Clear</Text>
              </Pressable>
            </View>
            <View style={{ paddingHorizontal: 20, gap: 14 }}>
              {CATEGORY_DISHES[activeCat].map((d) => (
                <Pressable
                  key={d.title}
                  onPress={() => {
                    if (!canGenerate) return router.push("/paywall");
                    router.push({ pathname: "/recipe", params: { q: d.query } });
                  }}
                >
                  <View style={[styles.featureCard, { borderColor: c.border }]}>
                    <Image source={{ uri: d.image }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.88)"]}
                      style={StyleSheet.absoluteFill}
                      start={{ x: 0, y: 0.25 }}
                      end={{ x: 0, y: 1 }}
                    />
                    <View style={styles.featureContent}>
                      <View style={styles.badgeRow}>
                        <View style={[styles.timeBadge, { backgroundColor: "rgba(212,175,55,0.92)" }]}>
                          <Feather name="clock" size={11} color={c.primaryForeground} />
                          <Text style={[styles.timeText, { color: c.primaryForeground }]}>{d.time}</Text>
                        </View>
                      </View>
                      <Text style={styles.featureTitle}>{d.title}</Text>
                      <Text style={styles.featureSub}>{d.sub}</Text>
                      <View style={styles.moreRow}>
                        <Text style={[styles.moreText, { color: c.gold }]}>See full recipe</Text>
                        <Feather name="arrow-right" size={13} color={c.gold} />
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.section, { color: c.foreground, marginTop: 28 }]}>
              {t("appName")} · Featured
            </Text>
            <View style={{ paddingHorizontal: 20, gap: 14 }}>
              {[
                { title: "Truffle Tagliatelle", sub: "Black truffle, 24-month parmigiano", time: "30 min", img: HERO_IMAGES[0], q: "truffle tagliatelle" },
                { title: "Wagyu A5", sub: "Garlic confit, smoked sea salt", time: "20 min", img: HERO_IMAGES[1], q: "wagyu steak" },
                { title: "Gold Lava Cake", sub: "Valrhona, edible gold leaf", time: "25 min", img: HERO_IMAGES[2], q: "molten chocolate lava cake" },
              ].map((f, i) => (
                <Pressable
                  key={i}
                  onPress={() => {
                    if (!canGenerate) return router.push("/paywall");
                    router.push({ pathname: "/recipe", params: { q: f.q } });
                  }}
                >
                  <View style={[styles.featureCard, { borderColor: c.border }]}>
                    <Image source={f.img} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.85)"]}
                      style={StyleSheet.absoluteFill}
                      start={{ x: 0, y: 0.3 }}
                      end={{ x: 0, y: 1 }}
                    />
                    <View style={styles.featureContent}>
                      <View style={[styles.timeBadge, { backgroundColor: "rgba(212,175,55,0.92)" }]}>
                        <Feather name="clock" size={11} color={c.primaryForeground} />
                        <Text style={[styles.timeText, { color: c.primaryForeground }]}>{f.time}</Text>
                      </View>
                      <Text style={styles.featureTitle}>{f.title}</Text>
                      <Text style={styles.featureSub}>{f.sub}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 18,
  },
  brand: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    letterSpacing: 6,
  },
  tag: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 4,
    maxWidth: 220,
  },
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    borderWidth: 1,
  },
  proBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  searchCard: {
    marginHorizontal: 20,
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
    fontSize: 15,
    padding: 0,
  },
  usage: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 12,
    textAlign: "center",
  },
  plannerCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: "rgba(212,175,55,0.06)",
  },
  plannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(212,175,55,0.10)",
  },
  plannerTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  plannerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  section: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 18,
    marginTop: 30,
    marginBottom: 14,
    paddingHorizontal: 22,
    letterSpacing: 0.4,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 22,
    marginTop: 28,
    marginBottom: 14,
  },
  sectionInline: {
    marginTop: 0,
    marginBottom: 0,
  },
  clearLink: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  badgeRow: {
    flexDirection: "row",
  },
  moreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  moreText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  featureCard: {
    height: 200,
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: "#111",
  },
  featureContent: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 18,
  },
  featureTitle: {
    color: "#f5f1e8",
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    marginTop: 6,
  },
  featureSub: {
    color: "#d6cfbe",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
  },
  timeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.4,
  },
});
