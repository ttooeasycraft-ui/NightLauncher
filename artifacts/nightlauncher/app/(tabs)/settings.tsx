import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLauncher } from "@/context/LauncherContext";
import { useColors } from "@/hooks/useColors";

const RAM_OPTIONS = [512, 1024, 2048, 3072, 4096, 6144, 8192];

function SectionHeader({ title, colors }: { title: string; colors: ReturnType<typeof useColors> }) {
  return (
    <Text
      style={[
        sectionHeaderStyle.text,
        { color: colors.accent, fontFamily: "Inter_600SemiBold" },
      ]}
    >
      {title}
    </Text>
  );
}

const sectionHeaderStyle = StyleSheet.create({
  text: { fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4, marginTop: 8 },
});

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useLauncher();
  const [javaArgs, setJavaArgs] = useState(settings.javaArgs);
  const [gameDir, setGameDir] = useState(settings.gameDirectory);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleRamSelect = (ram: number) => {
    updateSettings({ ramAllocation: ram });
    Haptics.selectionAsync();
  };

  const handleSaveJavaArgs = () => {
    updateSettings({ javaArgs });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleSaveGameDir = () => {
    updateSettings({ gameDirectory: gameDir });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleReset = () => {
    Alert.alert(
      "Restaurar padrões",
      "Isso irá resetar todas as configurações. Continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resetar",
          style: "destructive",
          onPress: () => {
            updateSettings({
              ramAllocation: 2048,
              javaArgs: "-XX:+UnlockExperimentalVMOptions -XX:+UseG1GC",
              gameDirectory: "/sdcard/NightLauncher",
              fullscreen: false,
              closeOnLaunch: false,
            });
            setJavaArgs("-XX:+UnlockExperimentalVMOptions -XX:+UseG1GC");
            setGameDir("/sdcard/NightLauncher");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const ramMb = settings.ramAllocation;
  const ramDisplay = ramMb >= 1024 ? `${ramMb / 1024} GB` : `${ramMb} MB`;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}
      >
        Configurações
      </Text>

      <SectionHeader title="Memória RAM" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.ramHeader}>
          <MaterialCommunityIcons name="memory" size={20} color={colors.accent} />
          <Text style={[styles.ramValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {ramDisplay} alocados
          </Text>
        </View>
        <View style={styles.ramOptions}>
          {RAM_OPTIONS.map((ram) => (
            <Pressable
              key={ram}
              onPress={() => handleRamSelect(ram)}
              style={[
                styles.ramBtn,
                {
                  backgroundColor:
                    settings.ramAllocation === ram
                      ? colors.primary
                      : colors.muted,
                  borderColor:
                    settings.ramAllocation === ram
                      ? colors.primary
                      : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.ramBtnText,
                  {
                    color:
                      settings.ramAllocation === ram
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                    fontFamily: "Inter_500Medium",
                  },
                ]}
              >
                {ram >= 1024 ? `${ram / 1024}G` : `${ram}M`}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.ramHint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Recomendado: 2–4 GB para versões com mods
        </Text>
      </View>

      <SectionHeader title="Argumentos Java" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.argHeader}>
          <Feather name="code" size={18} color={colors.accent} />
          <Text style={[styles.argLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            JVM Arguments
          </Text>
        </View>
        <TextInput
          value={javaArgs}
          onChangeText={setJavaArgs}
          multiline
          numberOfLines={3}
          style={[
            styles.argsInput,
            {
              backgroundColor: colors.input,
              color: colors.foreground,
              borderColor: colors.border,
              fontFamily: "Inter_400Regular",
            },
          ]}
          placeholderTextColor={colors.mutedForeground}
        />
        <Pressable
          onPress={handleSaveJavaArgs}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
            Salvar
          </Text>
        </Pressable>
      </View>

      <SectionHeader title="Diretório do jogo" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.argHeader}>
          <Feather name="folder" size={18} color={colors.accent} />
          <Text style={[styles.argLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            Pasta do Minecraft
          </Text>
        </View>
        <TextInput
          value={gameDir}
          onChangeText={setGameDir}
          style={[
            styles.dirInput,
            {
              backgroundColor: colors.input,
              color: colors.foreground,
              borderColor: colors.border,
              fontFamily: "Inter_400Regular",
            },
          ]}
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Pressable
          onPress={handleSaveGameDir}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
            Salvar
          </Text>
        </Pressable>
      </View>

      <SectionHeader title="Comportamento" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Feather name="maximize" size={18} color={colors.accent} />
            <View>
              <Text style={[styles.switchLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Tela cheia
              </Text>
              <Text style={[styles.switchSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Iniciar em modo fullscreen
              </Text>
            </View>
          </View>
          <Switch
            value={settings.fullscreen}
            onValueChange={(v) => {
              updateSettings({ fullscreen: v });
              Haptics.selectionAsync();
            }}
            trackColor={{ false: colors.muted, true: colors.primary }}
            thumbColor={colors.primaryForeground}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Feather name="log-out" size={18} color={colors.accent} />
            <View>
              <Text style={[styles.switchLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Fechar ao iniciar
              </Text>
              <Text style={[styles.switchSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Fechar o launcher quando o jogo abrir
              </Text>
            </View>
          </View>
          <Switch
            value={settings.closeOnLaunch}
            onValueChange={(v) => {
              updateSettings({ closeOnLaunch: v });
              Haptics.selectionAsync();
            }}
            trackColor={{ false: colors.muted, true: colors.primary }}
            thumbColor={colors.primaryForeground}
          />
        </View>
      </View>

      <SectionHeader title="Sobre" colors={colors} />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, gap: 8 }]}>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Versão
          </Text>
          <Text style={[styles.aboutValue, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            NightLauncher 1.0.0
          </Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Runtime Java
          </Text>
          <Text style={[styles.aboutValue, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            JRE 17 (integrado)
          </Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={[styles.aboutLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Plataforma
          </Text>
          <Text style={[styles.aboutValue, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            Android (ARM64)
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleReset}
        style={[
          styles.resetBtn,
          { borderColor: colors.destructive },
        ]}
      >
        <Feather name="refresh-ccw" size={16} color={colors.destructive} />
        <Text
          style={[
            styles.resetText,
            { color: colors.destructive, fontFamily: "Inter_500Medium" },
          ]}
        >
          Restaurar padrões
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 8 },
  title: { fontSize: 26, marginBottom: 8 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  ramHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  ramValue: { fontSize: 18 },
  ramOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  ramBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  ramBtnText: { fontSize: 13 },
  ramHint: { fontSize: 12 },
  argHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  argLabel: { fontSize: 15 },
  argsInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    minHeight: 70,
    textAlignVertical: "top",
  },
  dirInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  },
  saveBtn: {
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  saveBtnText: { fontSize: 14 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchInfo: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  switchLabel: { fontSize: 15 },
  switchSub: { fontSize: 12, marginTop: 2 },
  divider: { height: 1 },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aboutLabel: { fontSize: 14 },
  aboutValue: { fontSize: 14 },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 8,
  },
  resetText: { fontSize: 15 },
});
