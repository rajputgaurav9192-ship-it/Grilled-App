import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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
import { LanguageSheet } from "@/components/LanguageSheet";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useColors } from "@/hooks/useColors";
import { SUPPORTED_LANGS } from "@/lib/translations";

export default function ProfileScreen() {
  const c = useColors();
  const { t, lang } = useI18n();
  const { user, signOut } = useAuth();
  const { tier, todayCount, dailyLimit } = useSubscription();
  const insets = useSafeAreaInsets();
  const [langSheet, setLangSheet] = useState(false);

  const langName = SUPPORTED_LANGS.find((l) => l.code === lang)?.native ?? "English";

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: insets.bottom + 120,
          paddingHorizontal: 22,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: c.gold }]}>{t("profile")}</Text>

        {/* User card */}
        <GlassCard style={styles.userCard}>
          <View style={[styles.avatar, { backgroundColor: c.gold }]}>
            <Text style={styles.avatarText}>
              {user?.email?.charAt(0).toUpperCase() ?? "G"}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.email, { color: c.foreground }]} numberOfLines={1}>
              {user?.email}
            </Text>
            <View
              style={[
                styles.tierTag,
                {
                  backgroundColor: tier === "pro" ? c.gold : c.secondary,
                  borderColor: tier === "pro" ? c.gold : c.border,
                },
              ]}
            >
              <Feather
                name={tier === "pro" ? "award" : "user"}
                size={11}
                color={tier === "pro" ? c.primaryForeground : c.mutedForeground}
              />
              <Text
                style={[
                  styles.tierText,
                  {
                    color: tier === "pro" ? c.primaryForeground : c.mutedForeground,
                  },
                ]}
              >
                {tier === "pro" ? t("pro") : t("free")}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Usage */}
        {tier !== "pro" && (
          <GlassCard style={styles.statCard}>
            <Text style={[styles.cardLabel, { color: c.mutedForeground }]}>
              {t("dailyUsage")}
            </Text>
            <View style={styles.usageRow}>
              <Text style={[styles.usageNum, { color: c.gold }]}>
                {todayCount}
                <Text style={{ color: c.mutedForeground, fontSize: 22 }}> / {dailyLimit}</Text>
              </Text>
            </View>
            <View style={[styles.bar, { backgroundColor: c.secondary }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: c.gold,
                    width: `${Math.min(100, (todayCount / dailyLimit) * 100)}%`,
                  },
                ]}
              />
            </View>
          </GlassCard>
        )}

        {/* Settings */}
        <Text style={[styles.section, { color: c.foreground }]}>{t("settings")}</Text>

        <Pressable onPress={() => setLangSheet(true)}>
          <GlassCard style={styles.row}>
            <Feather name="globe" size={20} color={c.gold} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: c.foreground }]}>
                {t("selectLanguage")}
              </Text>
              <Text style={[styles.rowSub, { color: c.mutedForeground }]}>{langName}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={c.mutedForeground} />
          </GlassCard>
        </Pressable>

        {tier !== "pro" && (
          <Pressable onPress={() => router.push("/paywall")}>
            <GlassCard style={styles.row}>
              <Feather name="award" size={20} color={c.gold} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: c.foreground }]}>
                  {t("upgrade")}
                </Text>
                <Text style={[styles.rowSub, { color: c.mutedForeground }]}>
                  {t("proBenefits")}
                </Text>
              </View>
              <Feather name="chevron-right" size={20} color={c.mutedForeground} />
            </GlassCard>
          </Pressable>
        )}

        <GoldButton
          label={t("signOut")}
          onPress={signOut}
          variant="outline"
          style={{ marginTop: 24 }}
        />
      </ScrollView>

      <LanguageSheet visible={langSheet} onClose={() => setLangSheet(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    marginBottom: 18,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    marginBottom: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 24,
    color: "#0a0a0a",
  },
  email: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  tierTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
    borderWidth: 1,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  tierText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  statCard: { padding: 18 },
  cardLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  usageRow: { marginTop: 6, marginBottom: 12 },
  usageNum: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 36,
  },
  bar: {
    height: 6,
    borderRadius: 100,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 100 },
  section: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 18,
    marginTop: 28,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    marginBottom: 10,
  },
  rowTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  rowSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
});
