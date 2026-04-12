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

**5-Tab Structure:**
- **Scan** — Real camera (iOS/Android): CameraView, 3-state machine (idle → countdown → review), face guide corners + scan line + pulse ring. Web: Full-screen simulated viewfinder with matching UI (dark bg, face guide corners, shutter button, face-detect delay). 2.5s AI analysis animation.
- **Results** — Score ring (animated count-up), 5-category breakdown bars (Symmetry, Jawline, Skin, Eyes, Hair), rule-based personalized glow-up tips, XP earned pill. Empty state with CTA.
- **Progress** — Level/XP card, 3 stat cards (avg/best/total), scan history timeline with mini bars, earned badge grid, locked badge grid.
- **Coach** — AI Coach avatar with goal cards (6 "I WANT TO" goals with AI images), goal management. Locked behind Coach+Plan paywall.
- **Plan** — 8-step dependency-based Glow-Up roadmap (XP rewards, step connectors, lock/unlock flow), daily habit checklist (6 habits +30 XP each), weekly schedule, "Know Your Face" cards. Locked behind Coach+Plan paywall.

**Paywall Tiers:**
- `isPro` — Scan unlock ($6.99–$14.99 one-time)
- `isMultiMaxPro` — Coach + Plan bundle ($4.99/mo)
- `isFullPotential` — $5.99 one-time full potential
- All Access — $59.99/yr (sets all three)

**Key Architecture:**
- `context/AppContext.tsx` — All state (scans, habits, XP/levels, badges, streaks, completedPlanTasks), `addScan()`, `completeHabit()`, `completePlanTask()`, `generateCategories()`, `getTips()`. AsyncStorage key: `@mmax_v2_state`.
- `screens/ScanScreen.tsx` — Real camera (iOS): CameraView + 3-state machine. Web: `SimulateScan` with full-screen viewfinder UI matching real app.
- `screens/ResultsScreen.tsx` — Category breakdown, tips, photo display
- `screens/ProgressScreen.tsx` — Badges grid, scan history, stats
- `screens/PlanScreen.tsx` — 8-task Glow-Up roadmap (GLOW_UP_TASKS, deps, XP toast), habits, weekly schedule, knowledge cards
- `screens/CoachScreen.tsx` — AI Coach hero + goal cards with AI images
- `components/ScoreRing.tsx` — Animated circular score display
- `components/SlideToUnlock.tsx` — Swipe-to-unlock paywall CTA

**App Store Config:** `app.json` has `bundleIdentifier: "com.mmax.looksmaxxing"`, iOS privacy infoPlist (NSCameraUsageDescription etc.), Android package name + permissions, expo-camera plugin. `eas.json` has dev/preview/production build profiles.

**Design:** Purple (#7C3AED) scan Pro, (#A855F7) Coach+Plan, amber (#F59E0B) XP/All Access, dark bg (#0A0A0F), card (#12101A). No backend — AsyncStorage only.

**Stack:** Expo Router, React Native, @react-native-async-storage/async-storage, expo-haptics, react-native-reanimated, expo-camera ~17.0.10
