import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "@/contexts/I18nContext";
import { useColors } from "@/hooks/useColors";
import { SUPPORTED_LANGS } from "@/lib/translations";

export function LanguageSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { lang, setLang, t } = useI18n();
  const c = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: c.overlay }]} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: c.card,
            borderColor: c.border,
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        <View style={styles.handle} />
        <Text style={[styles.title, { color: c.foreground }]}>{t("selectLanguage")}</Text>
        <FlatList
          data={SUPPORTED_LANGS}
          keyExtractor={(i) => i.code}
          renderItem={({ item }) => {
            const active = item.code === lang;
            return (
              <Pressable
                onPress={async () => {
                  await setLang(item.code);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  { borderColor: c.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <View>
                  <Text style={[styles.native, { color: c.foreground }]}>{item.native}</Text>
                  <Text style={[styles.eng, { color: c.mutedForeground }]}>{item.label}</Text>
                </View>
                {active ? <Feather name="check" size={20} color={c.gold} /> : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: "75%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    paddingHorizontal: 8,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#3a342b",
    alignSelf: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  native: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  eng: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
