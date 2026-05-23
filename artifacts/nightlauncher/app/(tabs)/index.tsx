import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLauncher } from "@/context/LauncherContext";
import { useColors } from "@/hooks/useColors";

const MOD_LOADER_COLORS: Record<string, string> = {
  vanilla: "#4CAF50",
  forge: "#E06B0E",
  fabric: "#BFAE95",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profiles, selectedVersion, selectedModLoader, mods, versions } =
    useLauncher();
  const activeProfile = profiles.find((p) => p.isActive) ?? profiles[0];
  const selectedVersionData = versions.find((v) => v.id === selectedVersion);

  const [isLaunching, setIsLaunching] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState("");

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glowAnim]);

  const handlePlay = useCallback(async () => {
    if (isLaunching) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 0.92,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setIsLaunching(true);
    setDownloadProgress(0);

    const steps = [
      "Verificando arquivos...",
      "Baixando assets...",
      "Baixando bibliotecas...",
      "Extraindo runtime Java...",
      "Iniciando Minecraft...",
    ];

    for (let i = 0; i < steps.length; i++) {
      setDownloadStatus(steps[i]);
      const targetProgress = ((i + 1) / steps.length) * 100;
      Animated.timing(progressAnim, {
        toValue: targetProgress,
        duration: 600,
        useNativeDriver: false,
      }).start();
      setDownloadProgress(targetProgress);
      await new Promise((r) => setTimeout(r, 700));
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setDownloadStatus("Pronto para jogar!");
    setTimeout(() => {
      setIsLaunching(false);
      setDownloadProgress(0);
      progressAnim.setValue(0);
      setDownloadStatus("");
    }, 1500);
  }, [isLaunching, pulseAnim, progressAnim]);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.9],
  });

  const installedCount = versions.filter((v) => v.installed).length;
  const enabledMods = mods.filter((m) => m.enabled).length;

  const topPadding =
    Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            contentFit="contain"
          />
          <Text style={[styles.appName, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            NightLauncher
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/(tabs)/profiles")}
          style={[styles.profileBadge, { backgroundColor: colors.secondary }]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
              {(activeProfile?.username ?? "P")[0].toUpperCase()}
            </Text>
          </View>
          <Text
            style={[styles.profileName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}
            numberOfLines={1}
          >
            {activeProfile?.username ?? "Player"}
          </Text>
          <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <View style={[styles.versionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.versionRow}>
          <View>
            <Text style={[styles.versionLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Versão selecionada
            </Text>
            <Text style={[styles.versionId, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              {selectedVersion}
            </Text>
          </View>
          <View style={styles.badges}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    selectedVersionData?.type === "release"
                      ? colors.primary + "33"
                      : colors.muted,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color:
                      selectedVersionData?.type === "release"
                        ? colors.accent
                        : colors.mutedForeground,
                    fontFamily: "Inter_600SemiBold",
                  },
                ]}
              >
                {selectedVersionData?.type === "release"
                  ? "Release"
                  : selectedVersionData?.type === "snapshot"
                  ? "Snapshot"
                  : selectedVersionData?.type === "old_beta"
                  ? "Beta"
                  : "Alpha"}
              </Text>
            </View>
            {selectedModLoader !== "vanilla" && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: MOD_LOADER_COLORS[selectedModLoader] + "33" },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: MOD_LOADER_COLORS[selectedModLoader],
                      fontFamily: "Inter_600SemiBold",
                    },
                  ]}
                >
                  {selectedModLoader.charAt(0).toUpperCase() +
                    selectedModLoader.slice(1)}
                </Text>
              </View>
            )}
          </View>
        </View>
        <Pressable onPress={() => router.push("/(tabs)/versions")}>
          <Text
            style={[styles.changeVersion, { color: colors.accent, fontFamily: "Inter_500Medium" }]}
          >
            Trocar versão →
          </Text>
        </Pressable>
      </View>

      <View style={styles.playContainer}>
        <Animated.View
          style={[
            styles.glowRing,
            {
              borderColor: colors.primary,
              opacity: glowOpacity,
            },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Pressable
            style={[
              styles.playButton,
              {
                backgroundColor: isLaunching ? colors.secondary : colors.primary,
                borderColor: isLaunching ? colors.border : colors.accent,
              },
            ]}
            onPress={handlePlay}
            disabled={isLaunching}
          >
            {isLaunching ? (
              <MaterialCommunityIcons
                name="loading"
                size={36}
                color={colors.primaryForeground}
              />
            ) : (
              <Feather name="play" size={36} color={colors.primaryForeground} />
            )}
          </Pressable>
        </Animated.View>
        <Text
          style={[styles.playText, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}
        >
          {isLaunching ? "Iniciando..." : "JOGAR"}
        </Text>
        {isLaunching && (
          <View style={styles.progressSection}>
            <Text
              style={[styles.downloadStatus, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}
            >
              {downloadStatus}
            </Text>
            <View
              style={[styles.progressBar, { backgroundColor: colors.muted }]}
            >
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: colors.primary,
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ["0%", "100%"],
                    }),
                  },
                ]}
              />
            </View>
            <Text
              style={[styles.progressText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}
            >
              {Math.round(downloadProgress)}%
            </Text>
          </View>
        )}
      </View>

      <View style={styles.statsRow}>
        <Pressable
          style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(tabs)/versions")}
        >
          <MaterialCommunityIcons name="minecraft" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {installedCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Instaladas
          </Text>
        </Pressable>
        <Pressable
          style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(tabs)/mods")}
        >
          <MaterialCommunityIcons name="puzzle" size={22} color={colors.accent} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {enabledMods}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Mods ativos
          </Text>
        </Pressable>
        <Pressable
          style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(tabs)/profiles")}
        >
          <Feather name="user" size={22} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {profiles.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Perfis
          </Text>
        </Pressable>
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <MaterialCommunityIcons name="shield-check" size={18} color={colors.success} />
        <Text style={[styles.infoText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Jogue Minecraft Java Edition sem conta premium. Suporte a Forge, Fabric e OptiFine.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 8 },
  appName: { fontSize: 20 },
  profileBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 12 },
  profileName: { fontSize: 14, maxWidth: 80 },
  versionCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  versionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  versionLabel: { fontSize: 12, marginBottom: 4 },
  versionId: { fontSize: 22 },
  badges: { flexDirection: "row", gap: 6 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 11 },
  changeVersion: { fontSize: 13 },
  playContainer: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  glowRing: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    top: 16,
  },
  playButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    shadowColor: "#7B00D4",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 12,
  },
  playText: { fontSize: 18, letterSpacing: 3 },
  progressSection: { width: "100%", gap: 8, alignItems: "center" },
  downloadStatus: { fontSize: 13 },
  progressBar: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 3 },
  progressText: { fontSize: 14 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  statValue: { fontSize: 20 },
  statLabel: { fontSize: 11 },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
});
