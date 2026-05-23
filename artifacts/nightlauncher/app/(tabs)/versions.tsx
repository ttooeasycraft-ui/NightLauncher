import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MCVersion, useLauncher } from "@/context/LauncherContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "release" | "snapshot" | "old_beta" | "old_alpha";

const FILTER_LABELS: Record<Filter, string> = {
  all: "Todas",
  release: "Release",
  snapshot: "Snapshot",
  old_beta: "Beta",
  old_alpha: "Alpha",
};

const VERSION_TYPE_COLORS: Record<string, string> = {
  release: "#7B00D4",
  snapshot: "#FFD60A",
  old_beta: "#FF9F0A",
  old_alpha: "#FF453A",
};

export default function VersionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    versions,
    selectedVersion,
    setSelectedVersion,
    installVersion,
    uninstallVersion,
  } = useLauncher();

  const [filter, setFilter] = useState<Filter>("all");
  const [installing, setInstalling] = useState<string | null>(null);

  const filtered =
    filter === "all" ? versions : versions.filter((v) => v.type === filter);

  const handleSelect = (v: MCVersion) => {
    if (!v.installed) return;
    Haptics.selectionAsync();
    setSelectedVersion(v.id);
  };

  const handleInstallToggle = async (v: MCVersion) => {
    if (v.installed) {
      Alert.alert(
        "Desinstalar versão",
        `Remover Minecraft ${v.id}?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Remover",
            style: "destructive",
            onPress: () => {
              uninstallVersion(v.id);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              );
            },
          },
        ]
      );
    } else {
      setInstalling(v.id);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await new Promise((r) => setTimeout(r, 1200));
      installVersion(v.id);
      setInstalling(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const renderItem = ({ item }: { item: MCVersion }) => {
    const isSelected = item.id === selectedVersion;
    const isInstalling = installing === item.id;
    const typeColor = VERSION_TYPE_COLORS[item.type];

    return (
      <Pressable
        onPress={() => handleSelect(item)}
        style={[
          styles.versionItem,
          {
            backgroundColor: isSelected ? colors.primary + "22" : colors.card,
            borderColor: isSelected ? colors.primary : colors.border,
          },
        ]}
      >
        <View style={styles.versionLeft}>
          <View
            style={[
              styles.typeIndicator,
              { backgroundColor: typeColor + "33" },
            ]}
          >
            <Text
              style={[
                styles.typeText,
                { color: typeColor, fontFamily: "Inter_700Bold" },
              ]}
            >
              {item.type === "release"
                ? "R"
                : item.type === "snapshot"
                ? "S"
                : item.type === "old_beta"
                ? "β"
                : "α"}
            </Text>
          </View>
          <View>
            <Text
              style={[
                styles.versionName,
                {
                  color: isSelected ? colors.accent : colors.foreground,
                  fontFamily: "Inter_600SemiBold",
                },
              ]}
            >
              {item.id}
            </Text>
            <Text
              style={[
                styles.versionType,
                { color: typeColor, fontFamily: "Inter_400Regular" },
              ]}
            >
              {FILTER_LABELS[item.type as Filter]}
            </Text>
          </View>
        </View>
        <View style={styles.versionRight}>
          {isSelected && (
            <View
              style={[
                styles.selectedBadge,
                { backgroundColor: colors.primary + "33" },
              ]}
            >
              <Text
                style={[
                  styles.selectedText,
                  { color: colors.accent, fontFamily: "Inter_600SemiBold" },
                ]}
              >
                Ativo
              </Text>
            </View>
          )}
          <Pressable
            onPress={() => handleInstallToggle(item)}
            style={[
              styles.installBtn,
              {
                backgroundColor: item.installed
                  ? colors.muted
                  : colors.primary,
                borderColor: item.installed ? colors.border : colors.primary,
              },
            ]}
          >
            {isInstalling ? (
              <MaterialCommunityIcons
                name="loading"
                size={16}
                color={colors.primaryForeground}
              />
            ) : item.installed ? (
              <Feather name="check" size={16} color={colors.success} />
            ) : (
              <Feather
                name="download"
                size={16}
                color={colors.primaryForeground}
              />
            )}
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPadding + 16,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.title,
            { color: colors.foreground, fontFamily: "Inter_700Bold" },
          ]}
        >
          Versões
        </Text>
        <Text
          style={[
            styles.subtitle,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          {versions.filter((v) => v.installed).length} instaladas
        </Text>

        <View style={styles.filters}>
          {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor:
                    filter === f ? colors.primary : colors.card,
                  borderColor: filter === f ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color:
                      filter === f ? colors.primaryForeground : colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                  },
                ]}
              >
                {FILTER_LABELS[f]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filtered.length > 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 6,
    borderBottomWidth: 1,
  },
  title: { fontSize: 26 },
  subtitle: { fontSize: 13 },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 13 },
  list: { paddingHorizontal: 20, paddingTop: 12 },
  versionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  versionLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  typeIndicator: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  typeText: { fontSize: 16 },
  versionName: { fontSize: 16 },
  versionType: { fontSize: 12, marginTop: 2 },
  versionRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  selectedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  selectedText: { fontSize: 11 },
  installBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
