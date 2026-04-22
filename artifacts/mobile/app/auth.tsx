import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { GoldButton } from "@/components/GoldButton";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useColors } from "@/hooks/useColors";

export default function AuthScreen() {
  const c = useColors();
  const { t } = useI18n();
  const { signIn, signUp, signInLocal, configured, supabaseHost } = useAuth();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    if (!email || !password) {
      setErr(t("error"));
      return;
    }
    setErr(null);
    setLoading(true);
    try {
      if (mode === "signin") await signIn(email.trim(), password);
      else await signUp(email.trim(), password);
      router.replace("/");
    } catch (e: any) {
      setErr(e?.message ?? t("error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <LinearGradient
        colors={["#241a10", "#0a0a0a"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.7 }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={[styles.wrap, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.brandWrap}>
            <Text style={[styles.brand, { color: c.gold }]}>GRILLED</Text>
            <Text style={[styles.brandSub, { color: c.mutedForeground }]}>
              {t("tagline")}
            </Text>
          </View>

          <GlassCard style={styles.card}>
            <Text style={[styles.title, { color: c.foreground }]}>
              {mode === "signin" ? t("welcome") : t("welcomeNew")}
            </Text>

            <View style={[styles.inputBox, { borderColor: c.border, backgroundColor: c.input }]}>
              <Feather name="mail" size={16} color={c.gold} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t("email")}
                placeholderTextColor={c.mutedForeground}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[styles.input, { color: c.foreground }]}
              />
            </View>

            <View style={[styles.inputBox, { borderColor: c.border, backgroundColor: c.input }]}>
              <Feather name="lock" size={16} color={c.gold} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={t("password")}
                placeholderTextColor={c.mutedForeground}
                secureTextEntry
                style={[styles.input, { color: c.foreground }]}
              />
            </View>

            {err ? (
              <Text style={[styles.err, { color: c.destructive }]}>{err}</Text>
            ) : null}
            <Text style={[styles.note, { color: c.mutedForeground }]}>
              {configured
                ? `Supabase: ${supabaseHost}`
                : "Supabase not configured — local sign-in only."}
            </Text>

            <GoldButton
              label={mode === "signin" ? t("signIn") : t("signUp")}
              onPress={submit}
              loading={loading}
              style={{ marginTop: 18 }}
            />

            <Pressable onPress={() => setMode(mode === "signin" ? "signup" : "signin")}>
              <Text style={[styles.toggle, { color: c.gold }]}>
                {mode === "signin" ? t("signUp") : t("signIn")}
              </Text>
            </Pressable>

            <Pressable
              onPress={async () => {
                await signInLocal(email);
                router.replace("/");
              }}
              style={{ marginTop: 4 }}
            >
              <Text style={[styles.skip, { color: c.mutedForeground }]}>
                Continue without account
              </Text>
            </Pressable>
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 22, justifyContent: "space-between" },
  brandWrap: { alignItems: "center", marginTop: 20 },
  brand: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 44,
    letterSpacing: 8,
  },
  brandSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  card: { padding: 22, marginBottom: 20 },
  title: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 22,
    marginBottom: 18,
    textAlign: "center",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 12,
  },
  input: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 15, padding: 0 },
  err: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 6, textAlign: "center" },
  note: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8, textAlign: "center" },
  toggle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    textAlign: "center",
    marginTop: 16,
    letterSpacing: 0.4,
  },
  skip: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textAlign: "center",
    marginTop: 14,
    letterSpacing: 0.4,
    textDecorationLine: "underline",
  },
});
