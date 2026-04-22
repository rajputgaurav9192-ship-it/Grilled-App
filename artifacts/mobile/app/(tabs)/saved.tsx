import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RecipeCard } from "@/components/RecipeCard";
import { useI18n } from "@/contexts/I18nContext";
import { useSavedRecipes } from "@/contexts/SavedRecipesContext";
import { useColors } from "@/hooks/useColors";

export default function SavedScreen() {
  const c = useColors();
  const { t } = useI18n();
  const { recipes } = useSavedRecipes();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={{ paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16), paddingHorizontal: 22, paddingBottom: 8 }}>
        <Text style={[styles.title, { color: c.gold }]}>{t("saved")}</Text>
      </View>

      {recipes.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="bookmark" size={42} color={c.goldDim} />
          <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
            {t("noSaved")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 110,
            gap: 16,
          }}
          renderItem={({ item }) => (
            <RecipeCard
              title={item.title}
              subtitle={item.description}
              imageUrl={item.imageUrl}
              time={item.time}
              onPress={() =>
                router.push({ pathname: "/recipe", params: { savedId: item.id } })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 32,
    letterSpacing: 0.5,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    textAlign: "center",
  },
});
