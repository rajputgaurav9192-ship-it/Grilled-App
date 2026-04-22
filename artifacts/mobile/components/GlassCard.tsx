import { BlurView } from "expo-blur";
import React from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  radius?: number;
};

export function GlassCard({ children, style, intensity = 40, radius = 22 }: Props) {
  const c = useColors();
  if (Platform.OS === "ios" || Platform.OS === "android") {
    return (
      <BlurView
        intensity={intensity}
        tint="dark"
        style={[
          styles.base,
          { borderRadius: radius, borderColor: c.glassBorder },
          style,
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.glassBg, borderRadius: radius }]} />
        <View style={{ position: "relative" }}>{children}</View>
      </BlurView>
    );
  }
  return (
    <View
      style={[
        styles.base,
        {
          borderRadius: radius,
          backgroundColor: c.glassBg,
          borderColor: c.glassBorder,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
});
