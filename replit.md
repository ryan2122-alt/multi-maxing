# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### M-Max Mobile App (`artifacts/m-max`)

A premium looksmaxxing / self-improvement mobile app built on Expo/React Native. Ground-up redesign based on a detailed product spec.

**4-Tab Structure:**
- **Scan** — Front camera with animated scanning overlay (face guide corners, scan line, pulse ring), 2.5s AI analysis animation, on-device only. Web fallback shows "Analyze Face" button.
- **Results** — Score ring (animated count-up), 5-category breakdown bars (Symmetry, Jawline, Skin, Eyes, Hair), rule-based personalized glow-up tips, XP earned pill. Empty state with CTA.
- **Progress** — Level/XP card, 3 stat cards (avg/best/total), scan history timeline with mini bars, earned badge grid, locked badge grid.
- **Plan** — Day-of-week focus card, daily habit checklist (6 habits with streak tracking, +30 XP each), weekly schedule, "Know Your Face" knowledge cards.

**Key Architecture:**
- `context/AppContext.tsx` — All state (scans, habits, XP/levels, badges, streaks), `addScan()`, `completeHabit()`, `generateCategories()`, `getTips()` rule-based tip library
- `screens/ScanScreen.tsx` — expo-camera CameraView, Reanimated scan line + pulse ring animations, haptic feedback
- `screens/ResultsScreen.tsx` — Category breakdown with animated bars, tip cards, photo display
- `screens/ProgressScreen.tsx` — Badges grid, scan history, stats
- `screens/PlanScreen.tsx` — Habit checklist with Reanimated spring animations, weekly schedule
- `components/ScoreRing.tsx` — Animated circular score display
- `components/CategoryBar.tsx` — Animated score bar per category with tip

**Design:** Deep purple (#7C3AED) primary, dark background (#0A0A0F), card (#12101A). No backend — AsyncStorage only. On-device processing, no cloud upload.

**Stack:** Expo Router, React Native, @react-native-async-storage/async-storage, expo-haptics, react-native-reanimated, expo-camera ~17.0.10
