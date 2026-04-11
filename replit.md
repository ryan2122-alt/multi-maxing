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

A self-improvement mobile app with 5 sections: Home, Looks Max, Fitness Max, Style Max, and Mindset Max.

**Features:**
- Home dashboard with level/XP system, streak tracking, and score overview
- Looks Max: AI face analysis with breakdown scores and improvement tips
- Fitness Max: 4 workout plans with exercise tracking, XP rewards, and session history
- Style Max: Color palettes, outfit formulas, and style rules
- Mindset Max: Daily habit tracking with streaks, badges, and motivational content
- Gamification: Levels (1-100), XP, badges, streaks
- Local persistence via AsyncStorage

**Stack:** Expo Router, React Native, @react-native-async-storage/async-storage, expo-haptics, react-native-reanimated

**Theme:** Dark gold & black (#0A0A0A background, #D4A853 gold primary)
