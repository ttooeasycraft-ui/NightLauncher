import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Mod, ModLoader, useLauncher } from "@/context/LauncherContext";
import { useColors } from "@/hooks/useColors";

const MOD_LOADERS: { id: ModLoader; label: string; color: string }[] = [
  { id: "vanilla", label: "Vanilla", color: "#4CAF50" },
  { id: "forge", label: "Forge", color: "#E06B0E" },
  { id: "fabric", label: "Fabric", color: "#BFAE95" },
];

const POPULAR_MODS = [
  { name: "OptiFine", version: "HD U H9" },
  { name: "JourneyMap", version: "5.9.18" },
  { name: "Just Enough Items", version: "15.3.0" },
  { name: "Biomes O Plenty", version: "18.0.0" },
  { name: "Tinkers Construct", version: "3.8.4" },
];

export default function ModsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mods, selectedModLoader, setSelectedModLoader, addMod, deleteMod, toggleMod } =
    useLauncher();

  const [showAddModal, setShowAddModal] = useState(false);
  const [modName, setModName] = useState("");
  const [modVersion, setModVersion] = useState("");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleAddMod = () => {
    if (!modName.trim()) return;
    addMod(modName.trim(), modVersion.trim() || "1.0.0");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setModName("");
    setModVersion("");
    setShowAddModal(false);
  };

  const handleAddPopular = (mod: { name: string; version: string }) => {
    addMod(mod.name, mod.version);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleDelete = (mod: Mod) => {
    Alert.alert("Remover mod", `Remover ${mod.name}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => {
          deleteMod(mod.id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      },
    ]);
  };

  const renderMod = ({ item }: { item: Mod }) => (
    <View
      style={[
        styles.modItem,
        {
          backgroundColor: item.enabled ? colors.card : colors.muted,
          borderColor: item.enabled ? colors.border : colors.muted,
          opacity: item.enabled ? 1 : 0.6,
        },
      ]}
    >
      <View style={[styles.modIcon, { backgroundColor: colors.primary + "33" }]}>
        <MaterialCommunityIcons name="puzzle" size={20} color={colors.accent} />
      </View>
      <View style={styles.modInfo}>
        <Text
          style={[
            styles.modName,
            { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
          ]}
        >
          {item.name}
        </Text>
        <Text
          style={[
            styles.modVersion,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          v{item.version} · {item.modLoader}
        </Text>
      </View>
      <View style={styles.modActions}>
        <Pressable
          onPress={() => {
            toggleMod(item.id);
            Haptics.selectionAsync();
          }}
          style={[
            styles.toggleBtn,
            {
              backgroundColor: item.enabled
                ? colors.success + "33"
                : colors.muted,
              borderColor: item.enabled ? colors.success : colors.border,
            },
          ]}
        >
          <Feather
            name={item.enabled ? "check" : "x"}
            size={14}
            color={item.enabled ? colors.success : colors.mutedForeground}
          />
        </Pressable>
        <Pressable onPress={() => handleDelete(item)}>
          <Feather name="trash-2" size={18} color={colors.destructive} />
        </Pressable>
      </View>
    </View>
  );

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
        <View style={styles.headerRow}>
          <Text
            style={[
              styles.title,
              { color: colors.foreground, fontFamily: "Inter_700Bold" },
            ]}
          >
            Mods
          </Text>
          <Pressable
            onPress={() => setShowAddModal(true)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={18} color={colors.primaryForeground} />
          </Pressable>
        </View>

        <View style={styles.loaderRow}>
          {MOD_LOADERS.map((l) => (
            <Pressable
              key={l.id}
              onPress={() => {
                setSelectedModLoader(l.id);
                Haptics.selectionAsync();
              }}
              style={[
                styles.loaderBtn,
                {
                  backgroundColor:
                    selectedModLoader === l.id
                      ? l.color + "33"
                      : colors.card,
                  borderColor:
                    selectedModLoader === l.id ? l.color : colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={
                  l.id === "vanilla"
                    ? "leaf"
                    : l.id === "forge"
                    ? "hammer"
                    : "diamond-stone"
                }
                size={16}
                color={
                  selectedModLoader === l.id ? l.color : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.loaderText,
                  {
                    color:
                      selectedModLoader === l.id ? l.color : colors.mutedForeground,
                    fontFamily: "Inter_600SemiBold",
                  },
                ]}
              >
                {l.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={mods}
        keyExtractor={(item) => item.id}
        renderItem={renderMod}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        scrollEnabled={!!mods.length}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="puzzle-outline"
              size={48}
              color={colors.border}
            />
            <Text
              style={[
                styles.emptyTitle,
                { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              Nenhum mod instalado
            </Text>
            <Text
              style={[
                styles.emptySubtitle,
                {
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            >
              Adicione mods abaixo ou usando o botão +
            </Text>
            <Text
              style={[
                styles.popularTitle,
                { color: colors.accent, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              Mods populares
            </Text>
            {POPULAR_MODS.map((m) => (
              <Pressable
                key={m.name}
                onPress={() => handleAddPopular(m)}
                style={[
                  styles.popularItem,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <MaterialCommunityIcons
                  name="puzzle"
                  size={16}
                  color={colors.accent}
                />
                <Text
                  style={[
                    styles.popularName,
                    {
                      color: colors.foreground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  {m.name}
                </Text>
                <Text
                  style={[
                    styles.popularVersion,
                    {
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                    },
                  ]}
                >
                  {m.version}
                </Text>
                <Feather name="plus" size={16} color={colors.primary} />
              </Pressable>
            ))}
          </View>
        }
      />

      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowAddModal(false)}
        >
          <Pressable
            style={[
              styles.modalContent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => {}}
          >
            <Text
              style={[
                styles.modalTitle,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Adicionar Mod
            </Text>
            <TextInput
              placeholder="Nome do mod"
              placeholderTextColor={colors.mutedForeground}
              value={modName}
              onChangeText={setModName}
              style={[
                styles.input,
                {
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  borderColor: colors.border,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            />
            <TextInput
              placeholder="Versão (ex: 1.0.0)"
              placeholderTextColor={colors.mutedForeground}
              value={modVersion}
              onChangeText={setModVersion}
              style={[
                styles.input,
                {
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  borderColor: colors.border,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            />
            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => setShowAddModal(false)}
                style={[
                  styles.cancelBtn,
                  { borderColor: colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.cancelText,
                    {
                      color: colors.mutedForeground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={handleAddMod}
                style={[
                  styles.confirmBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.confirmText,
                    {
                      color: colors.primaryForeground,
                      fontFamily: "Inter_600SemiBold",
                    },
                  ]}
                >
                  Adicionar
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 26 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderRow: { flexDirection: "row", gap: 8 },
  loaderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  loaderText: { fontSize: 13 },
  list: { paddingHorizontal: 20, paddingTop: 12 },
  modItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  modIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  modInfo: { flex: 1 },
  modName: { fontSize: 15 },
  modVersion: { fontSize: 12, marginTop: 2 },
  modActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  toggleBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  emptyContainer: { alignItems: "center", paddingTop: 24, gap: 10 },
  emptyTitle: { fontSize: 18, marginTop: 8 },
  emptySubtitle: { fontSize: 13, textAlign: "center" },
  popularTitle: { fontSize: 15, marginTop: 16 },
  popularItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    width: "100%",
  },
  popularName: { flex: 1, fontSize: 14 },
  popularVersion: { fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    margin: 16,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    gap: 12,
  },
  modalTitle: { fontSize: 20, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  cancelText: { fontSize: 15 },
  confirmBtn: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 12,
  },
  confirmText: { fontSize: 15 },
});
