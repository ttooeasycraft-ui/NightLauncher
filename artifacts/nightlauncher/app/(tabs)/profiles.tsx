import { Feather } from "@expo/vector-icons";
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

import { Profile, useLauncher } from "@/context/LauncherContext";
import { useColors } from "@/hooks/useColors";

const AVATAR_COLORS = [
  "#7B00D4",
  "#FF453A",
  "#FF9F0A",
  "#30D158",
  "#0A84FF",
  "#BF5AF2",
  "#FF2D55",
  "#5AC8FA",
];

function getAvatarColor(username: string) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function ProfilesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profiles, addProfile, deleteProfile, setActiveProfile } = useLauncher();

  const [showModal, setShowModal] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleAdd = () => {
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Digite um nome de usuário");
      return;
    }
    if (trimmed.length < 3) {
      setError("Mínimo 3 caracteres");
      return;
    }
    if (trimmed.length > 16) {
      setError("Máximo 16 caracteres");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setError("Apenas letras, números e _");
      return;
    }
    addProfile(trimmed);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setUsername("");
    setError("");
    setShowModal(false);
  };

  const handleDelete = (p: Profile) => {
    if (profiles.length === 1) {
      Alert.alert("Aviso", "Você precisa ter pelo menos um perfil.");
      return;
    }
    Alert.alert("Excluir perfil", `Remover o perfil "${p.username}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          deleteProfile(p.id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      },
    ]);
  };

  const handleSelect = (p: Profile) => {
    if (p.isActive) return;
    setActiveProfile(p.id);
    Haptics.selectionAsync();
  };

  const renderProfile = ({ item }: { item: Profile }) => {
    const avatarColor = getAvatarColor(item.username);
    return (
      <Pressable
        onPress={() => handleSelect(item)}
        style={[
          styles.profileCard,
          {
            backgroundColor: item.isActive ? colors.primary + "22" : colors.card,
            borderColor: item.isActive ? colors.primary : colors.border,
          },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
          <Text
            style={[
              styles.avatarText,
              { color: "#FFFFFF", fontFamily: "Inter_700Bold" },
            ]}
          >
            {item.username[0].toUpperCase()}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text
            style={[
              styles.profileName,
              {
                color: item.isActive ? colors.accent : colors.foreground,
                fontFamily: "Inter_600SemiBold",
              },
            ]}
          >
            {item.username}
          </Text>
          <Text
            style={[
              styles.profileMode,
              { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
            ]}
          >
            Modo offline · Sem conta premium
          </Text>
        </View>
        <View style={styles.profileRight}>
          {item.isActive ? (
            <View
              style={[
                styles.activeBadge,
                { backgroundColor: colors.primary + "33" },
              ]}
            >
              <Text
                style={[
                  styles.activeText,
                  { color: colors.accent, fontFamily: "Inter_600SemiBold" },
                ]}
              >
                Ativo
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={() => handleDelete(item)}
              style={styles.deleteBtn}
            >
              <Feather name="trash-2" size={18} color={colors.destructive} />
            </Pressable>
          )}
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
        <View style={styles.headerRow}>
          <View>
            <Text
              style={[
                styles.title,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Perfis
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Modo offline · Sem conta Microsoft
            </Text>
          </View>
          <Pressable
            onPress={() => setShowModal(true)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={profiles}
        keyExtractor={(item) => item.id}
        renderItem={renderProfile}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        scrollEnabled={!!profiles.length}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View
            style={[
              styles.infoBox,
              {
                backgroundColor: colors.secondary + "66",
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="info" size={16} color={colors.accent} />
            <Text
              style={[
                styles.infoText,
                {
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            >
              O NightLauncher permite jogar Minecraft Java Edition sem precisar de uma conta Microsoft/Mojang paga. Cada perfil usa um username personalizado.
            </Text>
          </View>
        }
      />

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setShowModal(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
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
              Novo perfil
            </Text>
            <Text
              style={[
                styles.modalSub,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              3–16 caracteres, letras/números/_
            </Text>
            <TextInput
              placeholder="Seu username"
              placeholderTextColor={colors.mutedForeground}
              value={username}
              onChangeText={(t) => {
                setUsername(t);
                setError("");
              }}
              maxLength={16}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                {
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  borderColor: error ? colors.destructive : colors.border,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            />
            {!!error && (
              <Text
                style={[
                  styles.errorText,
                  { color: colors.destructive, fontFamily: "Inter_400Regular" },
                ]}
              >
                {error}
              </Text>
            )}
            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => {
                  setShowModal(false);
                  setUsername("");
                  setError("");
                }}
                style={[styles.cancelBtn, { borderColor: colors.border }]}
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
                onPress={handleAdd}
                style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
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
                  Criar perfil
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
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 26 },
  subtitle: { fontSize: 13, marginTop: 2 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16 },
  profileMode: { fontSize: 12, marginTop: 3 },
  profileRight: { alignItems: "flex-end" },
  activeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  activeText: { fontSize: 12 },
  deleteBtn: { padding: 4 },
  infoBox: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalCard: {
    margin: 16,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    gap: 12,
  },
  modalTitle: { fontSize: 22 },
  modalSub: { fontSize: 13, marginTop: -4 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  errorText: { fontSize: 13, marginTop: -6 },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 13,
  },
  cancelText: { fontSize: 15 },
  confirmBtn: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 13,
  },
  confirmText: { fontSize: 15 },
});
