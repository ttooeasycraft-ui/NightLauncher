# NightLauncher

A Minecraft Java Edition launcher for Android — play without a paid account, with Forge, Fabric, and mod support.

## Run & Operate

- `pnpm --filter @workspace/nightlauncher run dev` — run the Expo dev server
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- Scan the QR code in Expo Go (Android) to test on a real device

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo + React Native (Expo Router)
- State: React Context + AsyncStorage (no backend DB needed)
- Icons: @expo/vector-icons (Feather + MaterialCommunityIcons)
- API: Express 5 (backend, not used by launcher)

## Where things live

- `artifacts/nightlauncher/` — the Expo mobile app
- `artifacts/nightlauncher/app/(tabs)/` — all 5 screens (Home, Versions, Mods, Profiles, Settings)
- `artifacts/nightlauncher/context/LauncherContext.tsx` — shared app state (profiles, mods, versions, settings)
- `artifacts/nightlauncher/constants/colors.ts` — NightLauncher color palette
- `artifacts/nightlauncher/assets/images/icon.png` — NightLauncher icon

## Architecture decisions

- Frontend-only: all data stored in AsyncStorage — no DB needed for a launcher
- LauncherContext holds all state: profiles, mods, selected version, mod loader, settings
- Dark theme forced (userInterfaceStyle: "dark"), splash background #0A0A0A
- Tab navigation with 5 sections matching the launcher feature set
- MC version list hardcoded with 27 versions (release, snapshot, beta, alpha)

## Product

- **Home**: play button with animated glow, active profile, selected version, stats
- **Versions**: browse all Minecraft versions, filter by type, install/uninstall
- **Mods**: Forge/Fabric/Vanilla mod loader selector, add/remove/toggle mods
- **Profiles**: offline profiles with custom username (no Microsoft account needed)
- **Settings**: RAM allocation (512MB–8GB), Java args, game directory, behavior toggles

## User preferences

- Language: Portuguese (Brazilian)
- Colors: primary #7B00D4, secondary #2D0057, background #0A0A0A
- App name: NightLauncher

## Gotchas

- Expo runs on $REPLIT_EXPO_DEV_DOMAIN — scan QR in Expo Go to test on Android device
- Google Play publishing is not currently supported on Replit (iOS App Store only via Expo Launch)
- Do not use the 'uuid' package — use Date.now().toString() + Math.random() instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure
- See the `expo` skill for mobile development guidelines
