import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ModLoader = "vanilla" | "forge" | "fabric";

export interface Profile {
  id: string;
  username: string;
  isActive: boolean;
  createdAt: number;
}

export interface Mod {
  id: string;
  name: string;
  version: string;
  modLoader: ModLoader;
  enabled: boolean;
  addedAt: number;
}

export interface LauncherSettings {
  ramAllocation: number;
  javaArgs: string;
  gameDirectory: string;
  fullscreen: boolean;
  closeOnLaunch: boolean;
}

export interface MCVersion {
  id: string;
  type: "release" | "snapshot" | "old_beta" | "old_alpha";
  installed: boolean;
}

const STORAGE_KEYS = {
  profiles: "nl_profiles",
  mods: "nl_mods",
  settings: "nl_settings",
  selectedVersion: "nl_selected_version",
  selectedModLoader: "nl_selected_mod_loader",
  installedVersions: "nl_installed_versions",
};

const DEFAULT_SETTINGS: LauncherSettings = {
  ramAllocation: 2048,
  javaArgs: "-XX:+UnlockExperimentalVMOptions -XX:+UseG1GC",
  gameDirectory: "/sdcard/NightLauncher",
  fullscreen: false,
  closeOnLaunch: false,
};

const MC_VERSIONS: MCVersion[] = [
  { id: "1.20.4", type: "release", installed: false },
  { id: "1.20.2", type: "release", installed: false },
  { id: "1.20.1", type: "release", installed: false },
  { id: "1.20", type: "release", installed: false },
  { id: "1.19.4", type: "release", installed: false },
  { id: "1.19.3", type: "release", installed: false },
  { id: "1.19.2", type: "release", installed: false },
  { id: "1.19", type: "release", installed: false },
  { id: "1.18.2", type: "release", installed: false },
  { id: "1.18.1", type: "release", installed: false },
  { id: "1.18", type: "release", installed: false },
  { id: "1.17.1", type: "release", installed: false },
  { id: "1.17", type: "release", installed: false },
  { id: "1.16.5", type: "release", installed: false },
  { id: "1.16.4", type: "release", installed: false },
  { id: "1.16.3", type: "release", installed: false },
  { id: "1.15.2", type: "release", installed: false },
  { id: "1.12.2", type: "release", installed: false },
  { id: "1.8.9", type: "release", installed: false },
  { id: "1.7.10", type: "release", installed: false },
  { id: "24w13a", type: "snapshot", installed: false },
  { id: "24w09a", type: "snapshot", installed: false },
  { id: "23w46a", type: "snapshot", installed: false },
  { id: "b1.7.3", type: "old_beta", installed: false },
  { id: "b1.4", type: "old_beta", installed: false },
  { id: "a1.2.6", type: "old_alpha", installed: false },
  { id: "a1.0.17", type: "old_alpha", installed: false },
];

interface LauncherContextType {
  profiles: Profile[];
  mods: Mod[];
  settings: LauncherSettings;
  selectedVersion: string;
  selectedModLoader: ModLoader;
  versions: MCVersion[];
  isLoading: boolean;
  addProfile: (username: string) => void;
  deleteProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
  addMod: (name: string, version: string) => void;
  deleteMod: (id: string) => void;
  toggleMod: (id: string) => void;
  updateSettings: (settings: Partial<LauncherSettings>) => void;
  setSelectedVersion: (version: string) => void;
  setSelectedModLoader: (loader: ModLoader) => void;
  installVersion: (versionId: string) => void;
  uninstallVersion: (versionId: string) => void;
}

const LauncherContext = createContext<LauncherContextType | null>(null);

export function LauncherProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [mods, setMods] = useState<Mod[]>([]);
  const [settings, setSettings] = useState<LauncherSettings>(DEFAULT_SETTINGS);
  const [selectedVersion, setSelectedVersionState] = useState<string>("1.20.4");
  const [selectedModLoader, setSelectedModLoaderState] =
    useState<ModLoader>("vanilla");
  const [versions, setVersions] = useState<MCVersion[]>(MC_VERSIONS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [
          profilesData,
          modsData,
          settingsData,
          versionData,
          modLoaderData,
          installedData,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.profiles),
          AsyncStorage.getItem(STORAGE_KEYS.mods),
          AsyncStorage.getItem(STORAGE_KEYS.settings),
          AsyncStorage.getItem(STORAGE_KEYS.selectedVersion),
          AsyncStorage.getItem(STORAGE_KEYS.selectedModLoader),
          AsyncStorage.getItem(STORAGE_KEYS.installedVersions),
        ]);

        if (profilesData) setProfiles(JSON.parse(profilesData));
        else {
          const defaultProfile: Profile = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            username: "Player",
            isActive: true,
            createdAt: Date.now(),
          };
          setProfiles([defaultProfile]);
          await AsyncStorage.setItem(
            STORAGE_KEYS.profiles,
            JSON.stringify([defaultProfile])
          );
        }

        if (modsData) setMods(JSON.parse(modsData));
        if (settingsData)
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(settingsData) });
        if (versionData) setSelectedVersionState(versionData);
        if (modLoaderData)
          setSelectedModLoaderState(modLoaderData as ModLoader);

        if (installedData) {
          const installed: string[] = JSON.parse(installedData);
          setVersions((prev) =>
            prev.map((v) => ({ ...v, installed: installed.includes(v.id) }))
          );
        }
      } catch {
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const addProfile = useCallback((username: string) => {
    const newProfile: Profile = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      username,
      isActive: false,
      createdAt: Date.now(),
    };
    setProfiles((prev) => {
      const updated = [...prev, newProfile];
      AsyncStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setProfiles((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setActiveProfile = useCallback((id: string) => {
    setProfiles((prev) => {
      const updated = prev.map((p) => ({ ...p, isActive: p.id === id }));
      AsyncStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addMod = useCallback(
    (name: string, version: string) => {
      const newMod: Mod = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name,
        version,
        modLoader: selectedModLoader === "vanilla" ? "forge" : selectedModLoader,
        enabled: true,
        addedAt: Date.now(),
      };
      setMods((prev) => {
        const updated = [...prev, newMod];
        AsyncStorage.setItem(STORAGE_KEYS.mods, JSON.stringify(updated));
        return updated;
      });
    },
    [selectedModLoader]
  );

  const deleteMod = useCallback((id: string) => {
    setMods((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.mods, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleMod = useCallback((id: string) => {
    setMods((prev) => {
      const updated = prev.map((m) =>
        m.id === id ? { ...m, enabled: !m.enabled } : m
      );
      AsyncStorage.setItem(STORAGE_KEYS.mods, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateSettings = useCallback((newSettings: Partial<LauncherSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setSelectedVersion = useCallback((version: string) => {
    setSelectedVersionState(version);
    AsyncStorage.setItem(STORAGE_KEYS.selectedVersion, version);
  }, []);

  const setSelectedModLoader = useCallback((loader: ModLoader) => {
    setSelectedModLoaderState(loader);
    AsyncStorage.setItem(STORAGE_KEYS.selectedModLoader, loader);
  }, []);

  const installVersion = useCallback((versionId: string) => {
    setVersions((prev) => {
      const updated = prev.map((v) =>
        v.id === versionId ? { ...v, installed: true } : v
      );
      const installed = updated.filter((v) => v.installed).map((v) => v.id);
      AsyncStorage.setItem(
        STORAGE_KEYS.installedVersions,
        JSON.stringify(installed)
      );
      return updated;
    });
  }, []);

  const uninstallVersion = useCallback((versionId: string) => {
    setVersions((prev) => {
      const updated = prev.map((v) =>
        v.id === versionId ? { ...v, installed: false } : v
      );
      const installed = updated.filter((v) => v.installed).map((v) => v.id);
      AsyncStorage.setItem(
        STORAGE_KEYS.installedVersions,
        JSON.stringify(installed)
      );
      return updated;
    });
  }, []);

  return (
    <LauncherContext.Provider
      value={{
        profiles,
        mods,
        settings,
        selectedVersion,
        selectedModLoader,
        versions,
        isLoading,
        addProfile,
        deleteProfile,
        setActiveProfile,
        addMod,
        deleteMod,
        toggleMod,
        updateSettings,
        setSelectedVersion,
        setSelectedModLoader,
        installVersion,
        uninstallVersion,
      }}
    >
      {children}
    </LauncherContext.Provider>
  );
}

export function useLauncher() {
  const ctx = useContext(LauncherContext);
  if (!ctx) throw new Error("useLauncher must be used within LauncherProvider");
  return ctx;
}
