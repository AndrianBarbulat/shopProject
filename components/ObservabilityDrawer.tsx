"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import {
  X,
  Menu,
  Activity,
  Eye,
  Clock,
  AlertTriangle,
  BarChart3,
  Server,
  Zap,
  Radio,
  Cpu,
  Shield,
  RefreshCw,
} from "lucide-react";

interface RouteDoc {
  title: string;
  icon: React.ReactNode;
  items: string[];
  color: string;
}

const routeData: Record<string, RouteDoc> = {
  "/": {
    title: "Product Listing — RUM & Core Vitals",
    icon: <Activity className="w-4 h-4" />,
    color: "indigo",
    items: [
      "RUM: Core Web Vitals (LCP, CLS, INP) tracked on initial page load.",
      "RUM: User session recording with 100% sample rate — full replay available.",
      "RUM: Resource timing for all Unsplash product images.",
      "APM: Supabase `GET /products` query latency traced via backend spans.",
      "Logs: Page view events with `{ route: '/' }` context injected into Datadog Log Management.",
      "RUM: Click actions tracked on 'Add to Cart' buttons — funnel analysis available.",
    ],
  },
  "/checkout": {
    title: "Checkout — Fault Injection & APM",
    icon: <AlertTriangle className="w-4 h-4" />,
    color: "red",
    items: [
      "APM: 1200ms artificial latency injected in `/api/checkout` to simulate enterprise payment gateway bottleneck.",
      "APM: Flame Graph reveals a visible 1.2s span labeled 'payment-gateway-authorization'.",
      "Error Tracking: 15% random 500 error rate seeds `POOL_EXHAUSTION` errors into Datadog Error Tracking.",
      "Log Management: Structured JSON logs with mock customer PII and transaction totals.",
      "RUM: Form interaction tracking — every keystroke and field blur captured.",
      "Log-to-Trace: Trace ID extracted from `x-datadog-trace-id` header and injected into error payload for correlation.",
    ],
  },
  "/observability": {
    title: "Live SRE Operations Terminal",
    icon: <Server className="w-4 h-4" />,
    color: "green",
    items: [
      "Secure Backend Proxy: `/api/logs` fetches real-time logs from Datadog API v2 using `DATADOG_API_KEY` and `DATADOG_APPLICATION_KEY`.",
      "Live Polling: Client polls `/api/logs` every 3 seconds, deduplicating by log ID with a 200-entry rolling buffer.",
      "Error Highlighting: Logs containing 'exhausted', pooling failures, or the 15% simulated errors render in bright red.",
      "JSON Parsing: Structured server logs are parsed into human-readable one-liners with emoji prefixes.",
      "Noise Suppression: `webpack-hmr`, Next.js stack frames, and self-referential poll errors are filtered from view.",
    ],
  },
};

function resolveDoc(pathname: string): RouteDoc {
  if (pathname.startsWith("/product/")) {
    return {
      title: "Product Detail — Funnel Analytics",
      icon: <Eye className="w-4 h-4" />,
      color: "indigo",
      items: [
        "RUM: Product detail page view tracked in user session timeline.",
        "RUM: 'Add to Cart' and 'Buy Now' click actions captured with `datadogRum.addAction()` for conversion funnel analysis.",
        "Custom RUM Action: `checkout_initiated` fires with cart_total and item_count payload on Buy Now.",
        "APM: Supabase query latency measured (single product fetch from `products` table).",
        "Logs: Product detail view events with `{ productId, productName }` context.",
        "RUM: Session replay available showing full product browsing behavior.",
      ],
    };
  }
  return routeData[pathname] || routeData["/"];
}

export default function ObservabilityDrawer() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const doc = resolveDoc(pathname);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const colorAccents: Record<string, string> = {
    indigo: "border-indigo-400/30 bg-indigo-500/10 text-indigo-300",
    red: "border-red-400/30 bg-red-500/10 text-red-300",
    green: "border-green-400/30 bg-green-500/10 text-green-300",
    amber: "border-amber-400/30 bg-amber-500/10 text-amber-300",
  };

  return (
    <>
      {/* Hamburger Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Open observability drawer"
      >
        <Menu className="w-6 h-6 text-gray-700" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
      </button>

      {/* Portal-rendered Dark Drawer */}
      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[9999] flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Slide-in Panel */}
          <div className="relative ml-auto w-full max-w-xl bg-[#0d1117] h-full shadow-2xl overflow-y-auto animate-slide-in-right border-l border-gray-800">
            {/* ── Header ── */}
            <div className="sticky top-0 z-10 bg-[#0d1117] border-b border-gray-800 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-900/30">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-100 tracking-wide">
                    DATADOG TELEMETRY BRIEF
                  </h2>
                  <p className="text-[10px] text-gray-500 font-mono">
                    Premier Support Engineer Demo
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* ── Section: Current Route Context ── */}
              <div
                className={`rounded-xl border p-4 ${
                  colorAccents[doc.color] || colorAccents.indigo
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {doc.icon}
                  <span className="text-[10px] font-mono uppercase tracking-widest opacity-70">
                    Route: {pathname}
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-100 mb-1">
                  {doc.title}
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Active observability signals on this route:
                </p>
              </div>

              {/* ── Route-Specific Items ── */}
              <div className="space-y-2">
                {doc.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 bg-[#161b22] rounded-lg border border-gray-800/50 hover:border-gray-700/50 transition-colors"
                  >
                    <span className="flex-shrink-0 w-5 h-5 bg-purple-900/40 text-purple-300 rounded-md flex items-center justify-center text-[10px] font-bold font-mono">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              {/* ── Section 1: Chaos Engine (Backend) ── */}
              <div className="border-t border-gray-800 pt-6">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                    Section 1 — Chaos Engine (Backend)
                  </h4>
                </div>
                <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        1200ms Synthetic Latency
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        The <code className="text-amber-400/80 bg-amber-900/20 px-1 rounded text-[10px]">/api/checkout</code> route handler executes{" "}
                        <code className="text-amber-400/80 bg-amber-900/20 px-1 rounded text-[10px]">await setTimeout(1200)</code> before
                        processing payment. This creates a visible{" "}
                        <code className="text-purple-400/80 bg-purple-900/20 px-1 rounded text-[10px]">payment-gateway-authorization</code>{" "}
                        span on Datadog APM Flame Graphs — simulating an enterprise
                        payment gateway or database connection pool bottleneck.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        15% Fault Injection Rate
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        <code className="text-red-400/80 bg-red-900/20 px-1 rounded text-[10px]">{`Math.random() < 0.15`}</code> triggers a 500
                        response with error type{" "}
                        <code className="text-red-400/80 bg-red-900/20 px-1 rounded text-[10px]">POOL_EXHAUSTION</code>.
                        This populates Datadog Error Tracking and Log Management —
                        every failure includes structured JSON with customer email
                        and transaction total for faceted search in Log Explorer.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Cpu className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Log-to-Trace Correlation
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        The <code className="text-blue-400/80 bg-blue-900/20 px-1 rounded text-[10px]">x-datadog-trace-id</code> header is
                        extracted from the incoming request and injected into the
                        JSON error payload under{" "}
                        <code className="text-blue-400/80 bg-blue-900/20 px-1 rounded text-[10px]">dd.trace_id</code>.{" "}
                        Datadog automatically correlates this log with the
                        corresponding APM trace — an SRE can click a slow trace and
                        instantly see the exact error log.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Section 2: Telemetry Pipeline (Frontend) ── */}
              <div className="border-t border-gray-800 pt-6">
                <div className="flex items-center gap-2 mb-3">
                  <Radio className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                    Section 2 — Telemetry Pipeline (Frontend)
                  </h4>
                </div>
                <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Eye className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        100% RUM Session Sample Rate
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        <code className="text-purple-400/80 bg-purple-900/20 px-1 rounded text-[10px]">@datadog/browser-rum</code> is initialized
                        with <code className="text-purple-400/80 bg-purple-900/20 px-1 rounded text-[10px]">sessionSampleRate: 100</code>.{" "}
                        Every user session is fully replayed in Datadog Session
                        Replay — no sampling gaps, no missing interactions.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Activity className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Auto-Captured User Interactions
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        <code className="text-green-400/80 bg-green-900/20 px-1 rounded text-[10px]">trackUserInteractions: true</code>{" "}
                        automatically captures all React <code className="text-green-400/80 bg-green-900/20 px-1 rounded text-[10px]">onClick</code>{" "}
                        events as RUM Actions. Add-to-cart clicks, Buy Now buttons,
                        and form submissions appear in the RUM Explorer without any
                        manual instrumentation.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <BarChart3 className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Custom RUM Actions with Business Context
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        Checkout flows emit{" "}
                        <code className="text-indigo-400/80 bg-indigo-900/20 px-1 rounded text-[10px]">datadogRum.addAction('checkout_initiated', &#123;...&#125;)</code>{" "}
                        with <code className="text-indigo-400/80 bg-indigo-900/20 px-1 rounded text-[10px]">cart_total</code>,{" "}
                        <code className="text-indigo-400/80 bg-indigo-900/20 px-1 rounded text-[10px]">item_count</code>, and{" "}
                        <code className="text-indigo-400/80 bg-indigo-900/20 px-1 rounded text-[10px]">customer_tier</code>{" "}
                        payload. Enables business analytics dashboards tracking
                        revenue drop-off alongside technical error metrics.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Section 3: Background Daemon ── */}
              <div className="border-t border-gray-800 pt-6">
                <div className="flex items-center gap-2 mb-3">
                  <RefreshCw className="w-4 h-4 text-green-400" />
                  <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                    Section 3 — Background Daemon
                  </h4>
                </div>
                <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Server className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Auto-Pilot Traffic Generator
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        A silent client-side daemon (<code className="text-green-400/80 bg-green-900/20 px-1 rounded text-[10px]">TrafficGenerator.tsx</code>)
                        runs a self-scheduling recursive timer that fires every 5–8
                        seconds. It randomly alternates between{" "}
                        <code className="text-green-400/80 bg-green-900/20 px-1 rounded text-[10px]">GET /api/products</code> and{" "}
                        <code className="text-green-400/80 bg-green-900/20 px-1 rounded text-[10px]">POST /api/checkout</code>,
                        injecting randomized payloads with bot credentials.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Organic APM Metric Building
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        Each request emits{" "}
                        <code className="text-yellow-400/80 bg-yellow-900/20 px-1 rounded text-[10px]">datadogLogs.logger.info()</code> with{" "}
                        <code className="text-yellow-400/80 bg-yellow-900/20 px-1 rounded text-[10px]">endpoint</code>,{" "}
                        <code className="text-yellow-400/80 bg-yellow-900/20 px-1 rounded text-[10px]">status</code>, and{" "}
                        <code className="text-yellow-400/80 bg-yellow-900/20 px-1 rounded text-[10px]">hitNumber</code> context.
                        This organically seeds Datadog APM Traces, RUM Sessions,
                        and Log Management — no manual clicking required to build
                        rich dashboards.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Shield className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">
                        Memory-Safe Implementation
                      </p>
                      <p className="text-xs text-gray-400 leading-relaxed mt-0.5">
                        Uses <code className="text-gray-400/80 bg-gray-700/30 px-1 rounded text-[10px]">useRef</code> for hit counting
                        (no re-render cycles),{" "}
                        <code className="text-gray-400/80 bg-gray-700/30 px-1 rounded text-[10px]">clearTimeout</code> on unmount,
                        and a <code className="text-gray-400/80 bg-gray-700/30 px-1 rounded text-[10px]">timerRef</code> null-guard
                        on toggle off. Default-enabled to start seeding Datadog
                        immediately on page load.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Dashboard Links ── */}
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-5 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="font-semibold text-xs">
                    Datadog Dashboard Links
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[
                    { label: "APM Traces", url: "https://app.datadoghq.eu/apm/traces" },
                    { label: "RUM Sessions", url: "https://app.datadoghq.eu/rum/explorer" },
                    { label: "Log Explorer", url: "https://app.datadoghq.eu/logs" },
                    { label: "Error Tracking", url: "https://app.datadoghq.eu/rum/error-tracking" },
                  ].map(({ label, url }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white/15 rounded-lg px-3 py-2 text-xs font-medium text-center hover:bg-white/25 transition-colors block"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}