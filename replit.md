# FoodHub — Multi-Tenant Restaurant Ordering Platform

## Overview

A full-stack multi-tenant restaurant ordering platform with customer storefront and admin dashboard. Built as a pnpm monorepo with OpenAPI-first architecture.

## Architecture

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Frontend**: React + Vite (Tailwind CSS v4)
- **Routing**: Wouter
- **State**: TanStack Query (React Query)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

| Artifact | Path | Description |
|---|---|---|
| `storefront` | `/` | Customer storefront + Admin dashboard |
| `api-server` | `/api` | REST API server |
| `mockup-sandbox` | `/__mockup` | Canvas component preview |

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Seeded Data

- **3 Tenants**: Burger Palace (USD, EN), Saffron Kitchen (SAR, AR), The Coffee House (USD, EN)
- **5 Branches**: 2x Burger Palace (NYC), 2x Saffron Kitchen (Riyadh), 1x Coffee House (NYC)
- **29 Menu items** across 12 categories
- **5 Sample orders** with various statuses and payment methods
- **5 Payouts** (completed + pending)
- **6 Delivery zones** across branches
- **3 Feature flag configs** (one per tenant)
- **3 Themes** (one per tenant)
- **5 Feature flag presets** (Quick Service, Full Service, Cafe Essentials, Arabic Market Ready, Cloud Kitchen)

## Features

### Customer Storefront
- Homepage with restaurant listing, food photos, ratings
- Per-restaurant menu with category tabs
- Add-to-cart with quantity controls
- Cart page with order summary
- Checkout with delivery/pickup, payment method selection (Card, Apple Pay, Cash)
- Order tracking with live status progression
- English/Arabic toggle with RTL support
- Dark mode toggle

### Admin Dashboard
- Summary dashboard (tenants, branches, orders, revenue, pending)
- Tenant management (create, list, manage)
- Branch management (per tenant, delivery zones, payouts)
- Menu management (categories + items, bilingual)
- Feature flags with toggle UI and preset configurations
- Theme editor with color presets and live preview
- Orders management with search, filter, and status advancement
- Prompt-to-App generation (describe a restaurant, generate full setup)

## API Routes

| Method | Path | Description |
|---|---|---|
| GET | /api/tenants | List tenants |
| POST | /api/tenants | Create tenant |
| GET | /api/tenants/:id | Get tenant |
| GET | /api/tenants/:id/branches | List branches |
| GET | /api/tenants/:id/menu | Get full menu with categories + items |
| GET | /api/tenants/:id/feature-flags | Get feature flags |
| PUT | /api/tenants/:id/feature-flags | Update feature flags |
| GET | /api/tenants/:id/theme | Get theme |
| PUT | /api/tenants/:id/theme | Update theme |
| GET | /api/branches/:id/delivery-zones | List delivery zones |
| GET | /api/branches/:id/payouts | List payouts |
| GET | /api/orders | List orders |
| POST | /api/orders | Create order |
| GET | /api/orders/:id | Get order |
| PATCH | /api/orders/:id/status | Update order status |
| GET | /api/dashboard/summary | Dashboard stats |
| POST | /api/generate | AI prompt-to-app generation |

## Important Notes

- **Codegen quirk**: orval regenerates `lib/api-zod/src/index.ts` with duplicate exports — fix is the post-step `echo 'export * from "./generated/api";' > lib/api-zod/src/index.ts` in `lib/api-spec/package.json` codegen script.
- **API path**: Feature flags are at `/api/tenants/:id/feature-flags` (not `/settings/feature-flags`)
- **Theme path**: Theme is at `/api/tenants/:id/theme` (not `/settings/theme`)
- **Feature flag presets**: Available at `/api/feature-flag-presets`
- **Preset response shape**: Presets from API have a nested `flags` object

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
