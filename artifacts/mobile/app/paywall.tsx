import { Feather } from "@expo/vector-icons";
import * as Localization from "expo-localization";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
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
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import {
  buildCheckoutHtml,
  currencyForLocale,
  priceForCurrency,
  RAZORPAY_KEY_PRESENT,
} from "@/lib/razorpay";

const FEATURES = [
  { icon: "infinity", key: "Unlimited recipes every day" },
  { icon: "zap", key: "Priority AI generation" },
  { icon: "globe", key: "Exclusive cuisines & techniques" },
  { icon: "bookmark", key: "Sync collection across devices" },
] as const;

export default function PaywallScreen() {
  const c = useColors();
  const { t } = useI18n();
  const { user } = useAuth();
  const { setPro, tier } = useSubscription();
  const insets = useSafeAreaInsets();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const currency = useMemo(
    () => currencyForLocale(Localization.getLocales()[0]?.languageTag),
    [],
  );
  const price = useMemo(() => priceForCurrency(currency), [currency]);

  const handleStart = () => {
    if (!RAZORPAY_KEY_PRESENT) {
      Alert.alert(
        "Razorpay key missing",
        "Add EXPO_PUBLIC_RAZORPAY_KEY_ID in the Secrets pane to enable payments.",
        [{ text: "OK" }],
      );
      return;
    }
    setCheckoutOpen(true);
  };

  const onPaymentMessage = async (raw: string) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === "success") {
        await setPro();
        setCheckoutOpen(false);
        Alert.alert("Welcome to Pro", "Enjoy unlimited recipes.");
        router.back();
      } else if (msg.type === "dismiss" || msg.type === "failed") {
        setCheckoutOpen(false);
      }
    } catch {
      setCheckoutOpen(false);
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
        <View style={{ alignItems: "center", marginBottom: 22 }}>
          <View style={[styles.crown, { borderColor: c.gold }]}>
            <Feather name="award" size={32} color={c.gold} />
          </View>
          <Text style={[styles.title, { color: c.foreground }]}>Grilled Pro</Text>
          <Text style={[styles.tag, { color: c.mutedForeground }]}>
            {t("proBenefits")}
          </Text>
        </View>

        <GlassCard style={styles.priceCard}>
          <Text style={[styles.priceTier, { color: c.gold }]}>PRO</Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: c.foreground }]}>{price.display}</Text>
            <Text style={[styles.per, { color: c.mutedForeground }]}>/ {t("perMonth")}</Text>
          </View>
          <Text style={[styles.fxNote, { color: c.mutedForeground }]}>
            Auto-converted to your local currency ({currency})
          </Text>

          <View style={{ marginTop: 18, gap: 12 }}>
            {FEATURES.map((f) => (
              <View key={f.key} style={styles.featureRow}>
                <Feather name={f.icon as any} size={16} color={c.gold} />
                <Text style={[styles.featureText, { color: c.foreground }]}>{f.key}</Text>
              </View>
            ))}
          </View>

          <GoldButton
            label={t("upgrade")}
            onPress={handleStart}
            style={{ marginTop: 22 }}
          />
        </GlassCard>

        <View style={[styles.compareCard, { borderColor: c.border }]}>
          <View style={styles.compareRow}>
            <Text style={[styles.compareTier, { color: c.mutedForeground }]}>
              {t("free")}
            </Text>
            <Text style={[styles.compareDesc, { color: c.mutedForeground }]}>
              3 {t("home").toLowerCase()} / day
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={checkoutOpen}
        animationType="slide"
        onRequestClose={() => setCheckoutOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: "#0a0a0a" }}>
          <View
            style={[
              styles.modalHeader,
              { paddingTop: insets.top + 8, borderBottomColor: c.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: c.foreground }]}>Razorpay</Text>
            <Pressable onPress={() => setCheckoutOpen(false)}>
              <Feather name="x" size={22} color={c.foreground} />
            </Pressable>
          </View>
          <WebView
            originWhitelist={["*"]}
            source={{
              html: buildCheckoutHtml({
                amount: price.amount,
                currency,
                email: user?.email,
                name: "Grilled Recipes",
                description: "Pro Monthly Subscription",
              }),
              baseUrl: "https://checkout.razorpay.com",
            }}
            onMessage={(e) => onPaymentMessage(e.nativeEvent.data)}
            javaScriptEnabled
            domStorageEnabled
            style={{ flex: 1, backgroundColor: "#0a0a0a" }}
          />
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
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 36,
    letterSpacing: 0.5,
  },
  tag: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  priceCard: { padding: 22 },
  priceTier: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 3,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  price: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 40,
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
    fontSize: 14,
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
