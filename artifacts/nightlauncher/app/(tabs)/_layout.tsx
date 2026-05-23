import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";

import { useColors } from "@/hooks/useColors";

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>Início</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="versions">
        <Icon sf={{ default: "square.stack", selected: "square.stack.fill" }} />
        <Label>Versões</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mods">
        <Icon sf={{ default: "puzzlepiece", selected: "puzzlepiece.fill" }} />
        <Label>Mods</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profiles">
        <Icon sf={{ default: "person", selected: "person.fill" }} />
        <Label>Perfis</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon sf={{ default: "gear", selected: "gear" }} />
        <Label>Config</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.secondary,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          height: isWeb ? 84 : 60,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: "Inter_500Medium",
          marginBottom: 4,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.secondary },
              ]}
            />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="house.fill" tintColor={color} size={size} />
            ) : (
              <Feather name="home" size={size - 2} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="versions"
        options={{
          title: "Versões",
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView
                name="square.stack.fill"
                tintColor={color}
                size={size}
              />
            ) : (
              <MaterialCommunityIcons
                name="minecraft"
                size={size - 2}
                color={color}
              />
            ),
        }}
      />
      <Tabs.Screen
        name="mods"
        options={{
          title: "Mods",
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView
                name="puzzlepiece.fill"
                tintColor={color}
                size={size}
              />
            ) : (
              <MaterialCommunityIcons
                name="puzzle"
                size={size - 2}
                color={color}
              />
            ),
        }}
      />
      <Tabs.Screen
        name="profiles"
        options={{
          title: "Perfis",
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="person.fill" tintColor={color} size={size} />
            ) : (
              <Feather name="user" size={size - 2} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Config",
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="gear" tintColor={color} size={size} />
            ) : (
              <Feather name="settings" size={size - 2} color={color} />
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
