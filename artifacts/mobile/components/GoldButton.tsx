import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle | ViewStyle[];
  variant?: "gold" | "outline" | "ghost";
};

export function GoldButton({
  label,
  onPress,
  loading,
  disabled,
  style,
  variant = "gold",
}: Props) {
  const c = useColors();

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  if (variant === "gold") {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.wrap,
          { opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
          style,
        ]}
      >
        <LinearGradient
          colors={["#f3d27a", "#d4af37", "#a8841d"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gold}
        >
          {loading ? (
            <ActivityIndicator color={c.primaryForeground} />
          ) : (
            <Text style={[styles.text, { color: c.primaryForeground }]}>{label}</Text>
          )}
        </LinearGradient>
      </Pressable>
    );
  }
  if (variant === "outline") {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.wrap,
          styles.outline,
          { borderColor: c.gold, opacity: pressed ? 0.7 : 1 },
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={c.gold} />
        ) : (
          <Text style={[styles.text, { color: c.gold }]}>{label}</Text>
        )}
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.ghost, { opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Text style={[styles.text, { color: c.mutedForeground }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: "hidden" },
  gold: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  outline: {
    borderWidth: 1,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  ghost: { paddingVertical: 12, alignItems: "center" },
  text: { fontSize: 16, fontWeight: "700", letterSpacing: 0.4, fontFamily: "Inter_600SemiBold" },
});
