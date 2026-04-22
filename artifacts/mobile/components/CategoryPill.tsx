import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export type Category = {
  key: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
};

type Props = {
  category: Category;
  active?: boolean;
  onPress: () => void;
};

export function CategoryPill({ category, active, onPress }: Props) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") {
          Haptics.selectionAsync();
        }
        onPress();
      }}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: active ? c.gold : c.card,
          borderColor: active ? c.gold : c.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Feather
        name={category.icon}
        size={14}
        color={active ? c.primaryForeground : c.gold}
      />
      <Text
        style={[
          styles.label,
          { color: active ? c.primaryForeground : c.foreground },
        ]}
      >
        {category.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
});
