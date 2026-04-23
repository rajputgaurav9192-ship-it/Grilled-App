import { Feather } from "@expo/vector-icons";
import * as Localization from "expo-localization";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { GlassCard } from "@/components/GlassCard";
import { GoldButton } from "@/components/GoldButton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSubscription, type Tier } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import {
  buildCheckoutHtml,
  currencyForLocale,
  priceForCurrency,
  RAZORPAY_KEY_PRESENT,
  type PlanId,
} from "@/lib/razorpay";

const BASIC_FEATURES = [
  { icon: "sunrise", text: "7 recipes every day" },
  { icon: "bookmark", text: "Save unlimited recipes" },
  { icon: "globe", text: "All cuisines & languages" },
  { icon: "image", text: "Beautiful dish photography" },
] as const;

const PRO_FEATURES = [
  { icon: "infinity", text: "Unlimited recipes every day" },
  { icon: "zap", text: "Priority AI generation" },
  { icon: "award", text: "Exclusive cuisines & techniques" },
  { icon: "cloud", text: "Sync collection across devices" },
] as const;

const YEARLY_FEATURES = [
  { icon: "infinity", text: "Everything in Pro, all year" },
  { icon: "trending-down", text: "Save ~40% vs monthly" },
  { icon: "star", text: "Chef's secret techniques library" },
  { icon: "users", text: "Wine & beverage pairings" },
  { icon: "calendar", text: "Weekly meal planner" },
  { icon: "download", text: "Offline recipe access" },
  { icon: "headphones", text: "Priority support" },
] as const;

export default function PaywallScreen() {
  const c = useColors();
  const { t } = useI18n();
  const { user } = useAuth();
  const { setTier, tier } = useSubscription();
  const insets = useSafeAreaInsets();
  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);

  const currency = useMemo(
    () => currencyForLocale(Localization.getLocales()[0]?.languageTag),
    [],
  );
  const basicPrice = useMemo(() => priceForCurrency(currency, "basic"), [currency]);
  const proPrice = useMemo(() => priceForCurrency(currency, "pro"), [currency]);
  const yearlyPrice = useMemo(() => priceForCurrency(currency, "yearly"), [currency]);

  const handleStart = (plan: PlanId) => {
    if (!RAZORPAY_KEY_PRESENT) {
      Alert.alert(
        "Razorpay key missing",
        "Add EXPO_PUBLIC_RAZORPAY_KEY_ID in the Secrets pane to enable payments.",
        [{ text: "OK" }],
      );
      return;
    }
    setCheckoutPlan(plan);
  };

  const onPaymentMessage = async (raw: string) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === "success") {
        const newTier: Tier = checkoutPlan === "basic" ? "basic" : "pro";
        await setTier(newTier);
        const planName =
          checkoutPlan === "basic"
            ? "Basic"
            : checkoutPlan === "yearly"
              ? "Pro Yearly"
              : "Pro";
        const planMsg =
          checkoutPlan === "basic"
            ? "You now have 7 recipes every day."
            : checkoutPlan === "yearly"
              ? "Welcome to a full year of unlimited recipes."
              : "Enjoy unlimited recipes.";
        setCheckoutPlan(null);
        Alert.alert(`Welcome to ${planName}`, planMsg);
        router.back();
      } else if (msg.type === "dismiss" || msg.type === "failed") {
        setCheckoutPlan(null);
      }
    } catch {
      setCheckoutPlan(null);
    }
  };

  if (tier === "pro") {
    return (
      <View style={[styles.container, { backgroundColor: c.background }]}>
        <View style={[styles.proWrap, { paddingTop: insets.top + 80 }]}>
          <Feather name="award" size={56} color={c.gold} />
          <Text style={[styles.proTitle, { color: c.foreground }]}>{t("pro")}</Text>
          <Text style={[styles.proSub, { color: c.mutedForeground }]}>
            {t("proBenefits")}
          </Text>
          <GoldButton label={t("continueBtn")} onPress={() => router.back()} style={{ marginTop: 28, alignSelf: "stretch" }} />
        </View>
      </View>
    );
  }

  const checkoutPrice =
    checkoutPlan === "basic"
      ? basicPrice
      : checkoutPlan === "yearly"
        ? yearlyPrice
        : proPrice;
  const checkoutDesc =
    checkoutPlan === "basic"
      ? "Basic Weekly Subscription"
      : checkoutPlan === "yearly"
        ? "Pro Yearly Subscription"
        : "Pro Monthly Subscription";

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <LinearGradient
        colors={["#2a1d10", "#0a0a0a"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.7 }}
      />
      <Pressable
        onPress={() => router.back()}
        style={[styles.close, { top: insets.top + 12, borderColor: c.glassBorder }]}
      >
        <Feather name="x" size={20} color={c.foreground} />
      </Pressable>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 64,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 22,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: "center", marginBottom: 18 }}>
          <View style={[styles.crown, { borderColor: c.gold }]}>
            <Feather name="award" size={32} color={c.gold} />
          </View>
          <Text style={[styles.title, { color: c.foreground }]}>Grilled Plans</Text>
          <Text style={[styles.tag, { color: c.mutedForeground }]}>
            Choose the rhythm that fits your kitchen.
          </Text>
        </View>

        {/* BASIC */}
        <GlassCard style={styles.priceCard}>
          <View style={styles.tierHeader}>
            <Text style={[styles.priceTier, { color: c.gold }]}>BASIC</Text>
            {tier === "basic" ? (
              <View style={[styles.activePill, { borderColor: c.gold }]}>
                <Text style={[styles.activeTxt, { color: c.gold }]}>ACTIVE</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: c.foreground }]}>
              {basicPrice.display}
            </Text>
            <Text style={[styles.per, { color: c.mutedForeground }]}>/ week</Text>
          </View>
          <Text style={[styles.fxNote, { color: c.mutedForeground }]}>
            Auto-converted to your local currency ({currency})
          </Text>

          <View style={{ marginTop: 16, gap: 10 }}>
            {BASIC_FEATURES.map((f) => (
              <View key={f.text} style={styles.featureRow}>
                <Feather name={f.icon as any} size={15} color={c.gold} />
                <Text style={[styles.featureText, { color: c.foreground }]}>
                  {f.text}
                </Text>
              </View>
            ))}
          </View>

          <GoldButton
            label={tier === "basic" ? "Current Plan" : "Choose Basic"}
            onPress={() => handleStart("basic")}
            disabled={tier === "basic"}
            style={{ marginTop: 18 }}
          />
        </GlassCard>

        {/* PRO MONTHLY */}
        <GlassCard style={[styles.priceCard, { marginTop: 14 }]}>
          <View style={styles.tierHeader}>
            <Text style={[styles.priceTier, { color: c.gold }]}>PRO MONTHLY</Text>
            <View style={[styles.activePill, { borderColor: c.gold }]}>
              <Text style={[styles.activeTxt, { color: c.gold }]}>POPULAR</Text>
            </View>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: c.foreground }]}>
              {proPrice.display}
            </Text>
            <Text style={[styles.per, { color: c.mutedForeground }]}>
              / {t("perMonth")}
            </Text>
          </View>
          <Text style={[styles.fxNote, { color: c.mutedForeground }]}>
            Auto-converted to your local currency ({currency})
          </Text>

          <View style={{ marginTop: 16, gap: 10 }}>
            {PRO_FEATURES.map((f) => (
              <View key={f.text} style={styles.featureRow}>
                <Feather name={f.icon as any} size={15} color={c.gold} />
                <Text style={[styles.featureText, { color: c.foreground }]}>
                  {f.text}
                </Text>
              </View>
            ))}
          </View>

          <GoldButton
            label={t("upgrade")}
            onPress={() => handleStart("pro")}
            style={{ marginTop: 18 }}
          />
        </GlassCard>

        {/* YEARLY */}
        <GlassCard style={[styles.priceCard, styles.yearlyCard, { marginTop: 14, borderColor: c.gold }]}>
          <View style={styles.tierHeader}>
            <Text style={[styles.priceTier, { color: c.gold }]}>PRO YEARLY</Text>
            <View style={[styles.bestPill, { backgroundColor: c.gold }]}>
              <Text style={styles.bestTxt}>BEST VALUE</Text>
            </View>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: c.foreground }]}>
              {yearlyPrice.display}
            </Text>
            <Text style={[styles.per, { color: c.mutedForeground }]}>/ year</Text>
          </View>
          <Text style={[styles.fxNote, { color: c.gold }]}>
            Save ~40% — under $4.75/month
          </Text>

          <View style={{ marginTop: 16, gap: 10 }}>
            {YEARLY_FEATURES.map((f) => (
              <View key={f.text} style={styles.featureRow}>
                <Feather name={f.icon as any} size={15} color={c.gold} />
                <Text style={[styles.featureText, { color: c.foreground }]}>
                  {f.text}
                </Text>
              </View>
            ))}
          </View>

          <GoldButton
            label="Go Yearly"
            onPress={() => handleStart("yearly")}
            style={{ marginTop: 18 }}
          />
        </GlassCard>

        <View style={[styles.compareCard, { borderColor: c.border }]}>
          <View style={styles.compareRow}>
            <Text style={[styles.compareTier, { color: c.mutedForeground }]}>
              {t("free")}
            </Text>
            <Text style={[styles.compareDesc, { color: c.mutedForeground }]}>
              3 recipes / day
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={checkoutPlan !== null}
        animationType="slide"
        onRequestClose={() => setCheckoutPlan(null)}
      >
        <View style={{ flex: 1, backgroundColor: "#0a0a0a" }}>
          <View
            style={[
              styles.modalHeader,
              { paddingTop: insets.top + 8, borderBottomColor: c.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: c.foreground }]}>Razorpay</Text>
            <Pressable onPress={() => setCheckoutPlan(null)}>
              <Feather name="x" size={22} color={c.foreground} />
            </Pressable>
          </View>
          {checkoutPlan ? (
            <WebView
              originWhitelist={["*"]}
              source={{
                html: buildCheckoutHtml({
                  amount: checkoutPrice.amount,
                  currency,
                  email: user?.email,
                  name: "Grilled Recipes",
                  description: checkoutDesc,
                }),
                baseUrl: "https://checkout.razorpay.com",
              }}
              onMessage={(e) => onPaymentMessage(e.nativeEvent.data)}
              javaScriptEnabled
              domStorageEnabled
              style={{ flex: 1, backgroundColor: "#0a0a0a" }}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  close: {
    position: "absolute",
    right: 18,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    backgroundColor: "rgba(10,10,10,0.65)",
    borderWidth: StyleSheet.hairlineWidth,
  },
  crown: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    letterSpacing: 0.5,
  },
  tag: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  priceCard: { padding: 20 },
  yearlyCard: {
    borderWidth: 1.5,
  },
  tierHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  priceTier: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 3,
  },
  activePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activeTxt: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.2,
  },
  bestPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  bestTxt: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.2,
    color: "#0a0a0a",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 4,
  },
  price: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 36,
  },
  per: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  fxNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 4,
  },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  featureText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  compareCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  compareRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  compareTier: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 1.5,
  },
  compareDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  proWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32 },
  proTitle: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    marginTop: 16,
  },
  proSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
