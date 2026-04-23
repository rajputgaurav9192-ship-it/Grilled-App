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

## Payments
- Currently using **Razorpay** (web only, suitable for `.replit.app` deployment and Android).
- Pricing: Basic $2.49/wk, Pro $7.99/mo, Pro Yearly $56.99/yr (auto FX-converted).
- **TODO when converting to native iOS/Android apps:** Swap Razorpay for **RevenueCat** (Apple requires native IAP for digital subscriptions). RevenueCat integration must be authorized via the integrations panel — user previously dismissed the popup; re-propose `connector:ccfg_revenuecat_01KED80FZSMH99H5FHQWSX7D4M` when user is ready to do EAS build for stores.
