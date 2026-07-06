# ⚡ TechShop — Observability-Driven Full-Stack E-Commerce Blueprint

A high-velocity Next.js 14 sandbox engineered to simulate enterprise-scale transaction processing, real-time telemetry ingestion, and chaotic system degradations — all monitored end-to-end via Datadog. Built for Premier Support Engineer interview demonstrations.

---

## 🏗 High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                                │
│  ┌──────────────┐  ┌───────────────┐  ┌────────────────────────┐  │
│  │ Datadog RUM  │  │ Session       │  │ Browser Logs Intake    │  │
│  │ (100% sample)│  │ Replay        │  │ (forwardErrorsToLogs)  │  │
│  └──────┬───────┘  └───────┬───────┘  └───────────┬────────────┘  │
│         └──────────────────┼───────────────────────┘              │
│                            │                                       │
│  ┌─────────────────────────▼──────────────────────────────────┐   │
│  │              Next.js 14 App Router (TypeScript)             │   │
│  │                                                             │   │
│  │  ┌─────────┐  ┌──────────────┐  ┌───────────────────────┐  │   │
│  │  │ /       │  │ /product/[id]│  │ /checkout             │  │   │
│  │  │ Products│  │ Detail Page  │  │ Form → POST /api/... │  │   │
│  │  └────┬────┘  └──────┬───────┘  └──────────┬────────────┘  │   │
│  │       │              │                      │                │   │
│  │       ▼              ▼                      ▼                │   │
│  │  ┌──────────────────────────────────────────────────────┐   │   │
│  │  │              API Route Handlers (Vercel)              │   │   │
│  │  │  GET  /api/products  → Supabase query, JSON logs    │   │   │
│  │  │  POST /api/checkout  → 1200ms delay, 15% 500 rate  │   │   │
│  │  │  GET  /api/logs      → Datadog API v2 proxy         │   │   │
│  │  └──────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
          │                        │                        │
          ▼                        ▼                        ▼
┌──────────────────┐  ┌──────────────────────┐  ┌──────────────────┐
│    SUPABASE      │  │   DATADOG EU (SaaS)   │  │  CUSTOM SRE VIEW │
│  (PostgreSQL)    │  │  • RUM Sessions       │  │  /observability  │
│  products table  │  │  • APM Traces/Spans   │  │  Live Log Stream │
│  + RLS policies  │  │  • Log Management     │  │  Terminal UI     │
│                  │  │  • Error Tracking     │  │  Polling @ 3s    │
└──────────────────┘  └──────────────────────┘  └──────────────────┘
```

---

## 🔬 Core Observability Mechanics (The Interview "Flex")

### Chaos Ingestion & Artificial Bottlenecks

The `/api/checkout` route handler is intentionally engineered to produce observable failure patterns:

| Mechanism | Implementation | Datadog Visibility |
|---|---|---|
| **1200ms Synthetic Latency** | `await new Promise(r => setTimeout(r, 1200))` before payment processing | Creates a visible `payment-gateway-authorization` span on APM Flame Graphs — demonstrates how enterprise payment gateways and database connection pools introduce latency |
| **15% Fault Injection** | `Math.random() < 0.15` triggers a 500 response with `"Database connection pool exhausted during payment gateway authorization."` | Seeds Datadog Error Tracking with `POOL_EXHAUSTION` error types; populates Log Management with structured error JSON containing `errorType`, `customer`, and `totalCents` context |
| **Structured JSON Logging** | Every request logs `console.log(JSON.stringify({...}))` with `route`, `method`, `event`, `customer`, `latencyMs`, and `trace_id` fields | Enables Log Explorer filtering, faceted search, and correlation between Logs ↔ APM Traces |

### Auto-Pilot Traffic Generator

A client-side runtime daemon (`TrafficGenerator.tsx`) runs continuously in the background to organically build dense telemetry:

- **Self-scheduling recursive timer** — fires every 5–8 seconds with randomized jitter to avoid detection patterns
- **Dual-endpoint targeting** — randomly alternates between `GET /api/products` and `POST /api/checkout`
- **Structured browser log emission** — each hit calls `datadogLogs.logger.info()` with `endpoint`, `method`, `status`, and `hitNumber` context
- **Memory-safe** — `useRef` for hit counting (no re-render cycles), `clearTimeout` on unmount, `timerRef` null-guard on toggle off
- **Default-enabled** — starts seeding Datadog immediately on page load; toggle OFF via footer button

### Context-Aware SRE Cheat Drawer

The `ObservabilityDrawer` hamburger menu (`components/ObservabilityDrawer.tsx`) uses `usePathname()` to deliver route-specific engineering documentation:

| Route | Drawer Content |
|---|---|
| `/` | Core Web Vitals tracking, session replay, Supabase query latency, add-to-cart funnel analysis |
| `/product/[id]` | Product detail page views, conversion funnel events, image resource timing |
| `/checkout` | APM bottleneck simulation, 15% error rate, structured log correlation, form interaction tracking |
| `/observability` | Logs API v2 proxy architecture, polling mechanism, error highlighting, JSON parsing pipeline, enterprise SRE pattern |

Includes clickable links to `app.datadoghq.eu` dashboards (APM Traces, RUM Sessions, Log Explorer, Error Tracking) that open in new tabs.

### API v2 Log Terminal (`/observability`)

A dark-themed, terminal-style SRE console that streams live Datadog logs:

- **Secure backend proxy** — `GET /api/logs` authenticates with `DATADOG_API_KEY` + `DATADOG_APPLICATION_KEY` to call the Datadog Logs API v2 search endpoint
- **3-second polling** — deduplicates by log `id`, maintains rolling 200-entry buffer, auto-scrolls to newest entries
- **Error highlighting** — logs containing `exhausted`, `pool_exhaustion`, 500 status, or error-level severity render in `text-red-400`
- **JSON parsing** — structured server logs (checkout events, APM spans, Supabase queries) are parsed into human-readable one-liners with emoji prefixes
- **Noise suppression** — filters out `__nextjs_original-stack-frame`, `webpack-hmr`, and self-referential `/api/logs` fetch errors

---

## 🛠 Technical Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | Next.js 14 (App Router, TypeScript) | Server-side rendering, API route handlers, file-based routing |
| **Styling** | Tailwind CSS 3.4 | Utility-first CSS with custom brand palette and keyframe animations |
| **State Management** | Zustand 5 | Lightweight cart store with add/remove/quantity/clear operations |
| **Database** | Supabase (PostgreSQL) | `products` table with Row Level Security, seeded with 4 premium items |
| **Icons** | Lucide React | Tree-shakeable SVG icon library |
| **RUM & Session Replay** | `@datadog/browser-rum` 5.x | 100% session sample rate, user interaction tracking, resource timing |
| **Browser Logs** | `@datadog/browser-logs` 5.x | Structured log emission from client components, forwarded console errors |
| **Log API Engine** | Datadog API v2 (`/api/v2/logs/events/search`) | Secure server-side log retrieval via API + Application key pair |
| **APM Traces** | Console-annotated spans | Server-side `console.log` with span context for Datadog APM correlation |

---

## 🔐 Environment Variables Blueprint

```env
# ─── Supabase Configuration ───
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<key>

# ─── Datadog Frontend (Client-Side / Public) ───
NEXT_PUBLIC_DATADOG_APPLICATION_ID=<rum-app-id>
NEXT_PUBLIC_DATADOG_CLIENT_TOKEN=pub<token>
NEXT_PUBLIC_DATADOG_SITE=datadoghq.eu
NEXT_PUBLIC_DATADOG_SERVICE=shop-ecommerce-demo
NEXT_PUBLIC_DATADOG_ENV=dev
NEXT_PUBLIC_DATADOG_VERSION=1.0.0

# ─── Datadog Backend (Server-Side / Protected) ───
# These are NEVER exposed to the browser. Used only in API route handlers.
DATADOG_API_KEY=<secret-api-key>
DATADOG_APPLICATION_KEY=<secret-app-key>
```

> ⚠️ **Security Note:** `NEXT_PUBLIC_*` variables are inlined at build time and visible in browser bundles. `DATADOG_API_KEY` and `DATADOG_APPLICATION_KEY` are server-only and never sent to the client.

---

## 🚀 Installation & Quick Start

```bash
# 1. Clone and install dependencies
git clone <repo-url>
cd shopProject
npm install

# 2. Set up the Supabase schema
#    Open your Supabase SQL Editor and paste the contents of:
#    supabase-schema.sql
#    This creates the `products` table and seeds 4 items.

# 3. Configure environment variables
#    Copy .env.local.example (or create .env.local) and fill in your keys

# 4. Start the development server
npm run dev
#    → Open http://localhost:3000

# 5. Verify production build
npm run build
#    → Should compile with zero TypeScript errors and all 9 routes
```

---

## 🎯 Operational Verification & Interview Run Guide

### 1. Verify Datadog RUM Ingestion
Open your browser's **Network tab** and filter by `browser-intake-datadoghq.eu`. You should see continuous POST requests to `/api/v2/replay` carrying `ddtags=sdk_version,env:dev,service:shop-ecommerce-demo`. These packets contain Session Replay data and RUM events — confirming the 100% sampling rate is actively streaming user interactions.

### 2. Confirm Error Tracking Population
Navigate to `/checkout`, fill in the form, and submit multiple times. Watch the server console for `"Database connection pool exhausted during payment gateway authorization."` log lines. In Datadog, open **APM → Traces** and filter by `service:shop-ecommerce-demo` — you'll see traces with 1200ms+ latency and a subset with `status:error`. Then open **Log Explorer** and search `@errorType:POOL_EXHAUSTION` to see the structured error payloads with customer email and transaction totals.

### 3. Validate Session Replay & Live Log Terminal
Open a fresh incognito window, browse to the app, add items to cart, and navigate between pages. In Datadog **RUM → Session Replay**, you'll see a full video playback of the session with click heatmaps. Simultaneously, open `/observability` in a secondary tab to watch the terminal stream live parsed logs — checkout events with `✅ Payment processed`, `🔥 CRITICAL: Database connection pool exhausted`, and `🤖 AutoPilot traffic` entries appearing in real time.