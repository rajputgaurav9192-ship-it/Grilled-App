import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  title: string;
  subtitle?: string;
  imageUrl: string;
  time?: string;
  onPress: () => void;
  height?: number;
};

export function RecipeCard({ title, subtitle, imageUrl, time, onPress, height = 220 }: Props) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.wrap, { opacity: pressed ? 0.9 : 1 }]}>
      <View style={[styles.card, { height, borderColor: c.border }]}>
        <Image
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0.4 }}
          end={{ x: 0, y: 1 }}
        />
        <View style={styles.content}>
          {time ? (
            <View style={[styles.timeBadge, { backgroundColor: "rgba(212,175,55,0.92)" }]}>
              <Feather name="clock" size={11} color={c.primaryForeground} />
              <Text style={[styles.timeText, { color: c.primaryForeground }]}>{time}</Text>
            </View>
          ) : null}
          <Text style={[styles.title, { color: "#f5f1e8" }]} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: "#d6cfbe" }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
  card: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: "#111",
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 18,
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    marginBottom: 4,
  },
  timeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.4,
  },
});
