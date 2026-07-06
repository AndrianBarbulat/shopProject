"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Terminal,
  Play,
  Pause,
  Trash2,
  Radio,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
} from "lucide-react";
import Link from "next/link";
import TerminalInfoModal from "@/components/TerminalInfoModal";

interface LogEntry {
  id: string;
  message: string;
  status: string;
  timestamp: string;
  tags: string[];
  service: string;
}

function makeLocalEntry(message: string, isError = false): LogEntry & { local?: boolean } {
  return {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    message,
    status: isError ? "error" : "info",
    timestamp: new Date().toISOString(),
    tags: [],
    service: "terminal-local",
    local: true,
  };
}

export default function ObservabilityPage() {
  const [logs, setLogs] = useState<(LogEntry & { local?: boolean })[]>([]);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchCount, setFetchCount] = useState(0);
  const terminalRef = useRef<HTMLDivElement>(null);

  const appendLocal = useCallback((msg: string, isError = false) => {
    setLogs((prev) => {
      const merged = [...prev, makeLocalEntry(msg, isError)];
      return merged.length > 200 ? merged.slice(-200) : merged;
    });
  }, []);

  const fetchLogs = useCallback(async () => {
    appendLocal("🔍 Polling Datadog Logs API v2 via /api/logs proxy...");

    try {
      const res = await fetch("/api/logs");
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || `API returned ${res.status}`);
        appendLocal(`⚠️ Datadog API returned ${res.status} — ${data.error || "check credentials in .env.local"}`, true);
        return;
      }

      setError(null);
      setFetchCount((c) => c + 1);

      if (data.logs && data.logs.length > 0) {
        setLogs((prev) => {
          const existingIds = new Set(prev.map((l) => l.id));
          // API returns newest-first; reverse to chronological (oldest → newest)
          const reversed = [...data.logs].reverse();
          const newLogs = reversed.filter(
            (l: LogEntry) => !existingIds.has(l.id)
          );
          // Append new logs to the end so newest streams into the bottom
          const merged = [...prev, ...newLogs];
          return merged.length > 200 ? merged.slice(-200) : merged;
        });
        appendLocal(`✅ Received ${data.logs.length} logs from Datadog (total: ${data.total ?? data.logs.length})`);
      } else {
        appendLocal("⏳ No new logs from Datadog — ingestion delay in progress (logs take ~2-3 min to appear in search API)");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to connect to Datadog API"
      );
      appendLocal("❌ Network error connecting to /api/logs proxy", true);
    }
  }, [appendLocal]);

  useEffect(() => {
    fetchLogs();

    if (paused) return;

    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, [paused, fetchLogs]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (terminalRef.current && !paused) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs, paused]);

  const clearLogs = () => {
    setLogs([]);
    setError(null);
  };

  const togglePause = () => {
    setPaused((p) => !p);
  };

  const isErrorLog = (log: LogEntry): boolean => {
    const msg = log.message.toLowerCase();
    const combined = `${log.status} ${msg}`;
    return (
      log.status === "error" ||
      combined.includes("exhausted") ||
      combined.includes("500") ||
      combined.includes("fail") ||
      combined.includes("pool_exhaustion")
    );
  };

  const formatTime = (timestamp: string): string => {
    try {
      const d = new Date(timestamp);
      return d.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return "--:--:--";
    }
  };

  const formatLogMessage = (log: LogEntry): string => {
    try {
      const parsed = JSON.parse(log.message);

      // Server-side checkout route logs
      if (parsed.event === "checkout-initiated") {
        return `🛒 Checkout started — Customer: ${parsed.customer?.email ?? "unknown"}, Total: ${parsed.totalFormatted ?? "$0.00"} via /api/checkout`;
      }
      if (parsed.event === "checkout-complete") {
        return `✅ Payment processed — TXN: ${parsed.transactionId ?? "N/A"}, Amount: ${parsed.totalFormatted ?? "$0.00"}, Latency: ${parsed.latencyMs ?? "?"}ms`;
      }
      if (parsed.event === "checkout-failed") {
        return `❌ Payment FAILED — ${parsed.error ?? "Unknown error"}, Code: ${parsed.errorType ?? "N/A"}`;
      }
      if (parsed.span === "payment-gateway-authorization") {
        return `⏱️ APM SPAN: payment-gateway-authorization — ${parsed.durationMs}ms artificial latency simulating enterprise backend bottleneck`;
      }
      if (parsed.errorType === "POOL_EXHAUSTION") {
        return `🔥 CRITICAL: Database connection pool exhausted during payment authorization — Simulated 15% error rate for Datadog Error Tracking demo`;
      }

      // API route logs
      if (parsed.productCount !== undefined && parsed.route) {
        return `📦 Supabase query: ${parsed.productCount} products fetched from 'products' table — ${parsed.latencyMs}ms response time`;
      }

      // Browser-side RUM / custom logs from Traffic Generator
      if (parsed.endpoint) {
        const verb = parsed.method === "POST" ? "POST →" : "GET ←";
        return `🤖 AutoPilot traffic: ${verb} ${parsed.endpoint} — Status: ${parsed.status ?? "?"}, Hit #${parsed.hitNumber ?? "?"}`;
      }
      if (parsed.productId && parsed.productName) {
        return `🛍️ User action: Added "${parsed.productName}" (ID: ${parsed.productId}) to shopping cart`;
      }
      if (parsed.route === "/" && parsed.productCount !== undefined) {
        return `📊 Product listing page loaded — ${parsed.productCount} products rendered, ${parsed.latencyMs}ms load time`;
      }

      // Generic JSON fallback with key summarization
      if (parsed.event) return `[${parsed.event}] ${parsed.route ?? ""} — ${parsed.timestamp ?? ""}`;
      if (parsed.error && parsed.code)
        return `⚠️ Error [${parsed.code}]: ${parsed.error.slice(0, 80)}`;
      return log.message.slice(0, 200);
    } catch {
      // Non-JSON plain text messages (mostly console.error from forwardErrorsToLogs)
      const msg = log.message;

      // Suppress noisy framework/internal fetch errors
      if (
        msg.includes("__nextjs_original-stack-frame") ||
        msg.includes("webpack-hmr") ||
        msg.includes("hot-update")
      ) {
        return "__SUPPRESS__";
      }

      if (msg.includes("Fetch error")) {
        const urlMatch = msg.match(/Fetch error\s*(GET|POST)\s*(.+)/);
        const url = urlMatch?.[2]?.trim() ?? "unknown";
        const method = urlMatch?.[1] ?? "?";

        // Self-referential polling errors from this terminal — suppress noise
        if (url.includes("/api/logs")) {
          return "__SUPPRESS__";
        }

        if (url.includes("/api/checkout")) {
          return `⚠️ Payment API unreachable — ${method} /api/checkout failed. Server may be restarting or the 15% simulated error triggered a cascade. This will self-resolve.`;
        }
        if (url.includes("/api/products")) {
          return `⚠️ Products API unreachable — ${method} /api/products failed. Supabase connection or server restart in progress.`;
        }
        return `🌐 Network error — ${method} request to ${url} failed. Check if the dev server is running.`;
      }
      if (msg.includes("Datadog] RUM")) {
        return `🔧 Datadog SDK initialized — RUM & Logs monitoring active for ${msg.match(/for\s+(.+)/)?.[1] ?? "shop-ecommerce-demo"}`;
      }
      if (msg.includes("[TrafficGenerator]")) {
        return msg.replace("[TrafficGenerator] ", "🚦 TrafficGen: ");
      }
      return msg.slice(0, 200);
    }
  };

  // Filter out suppressed noise entries
  const displayedLogs = logs.filter((log) => {
    // Skip ephemeral noise from HMR, stack frames, and self-referential polling
    const msg = log.message;
    if (msg.includes("__nextjs_original-stack-frame")) return false;
    if (msg.includes("webpack-hmr")) return false;
    if (msg.includes("/api/logs") && msg.includes("Fetch error")) return false;
    if (msg.includes("Fetch error")) return false;
    if (msg.includes("Polling Datadog Logs API")) return false;
    return true;
  });

  const errorCount = logs.filter(isErrorLog).length;

  return (
    <div className="min-h-screen bg-[#0c1219] text-green-400/90 font-mono">
      {/* ─── HEADER ─── */}
      <header className="border-b border-green-800/30 bg-[#0d1117]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-900/50 border border-green-600/30 rounded-lg flex items-center justify-center">
                <Terminal className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold tracking-wider uppercase text-green-300">
                  LIVE SRE OPERATIONAL COMMAND
                </h1>
                <p className="text-[10px] text-green-600 tracking-wide">
                  ROUTED VIA DATADOG LOGS API &nbsp;|&nbsp; POLLING EVERY 3s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <TerminalInfoModal />
              <Link
                href="/"
                className="text-[10px] text-green-600 hover:text-green-400 transition-colors border border-green-800/30 rounded px-3 py-1.5"
              >
                ← Back to Shop
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ─── STATUS BAR ─── */}
      <div className="border-b border-green-800/20 bg-[#0d1117]/50 px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-4 text-[10px]">
          <span className="flex items-center gap-1.5 text-green-500">
            <Radio className="w-3 h-3 animate-pulse" />
            {paused ? "STREAM PAUSED" : "LIVE SYNC ACTIVE"}
          </span>
          <span className="text-green-600">
            Logs: <span className="text-green-400 font-bold">{logs.length}</span>
          </span>
          <span className="text-red-600">
            Errors: <span className="text-red-400 font-bold">{errorCount}</span>
          </span>
          <span className="text-green-700">
            Fetches: <span className="text-green-500">{fetchCount}</span>
          </span>
          {error && (
            <span className="text-red-500 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {error.slice(0, 60)}
            </span>
          )}
        </div>
      </div>

      {/* ─── TOOLBAR ─── */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2">
        <button
          onClick={togglePause}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold border transition-all ${
            paused
              ? "bg-green-900/30 border-green-600/40 text-green-400 hover:bg-green-900/50"
              : "bg-red-900/20 border-red-600/30 text-red-400 hover:bg-red-900/40"
          }`}
        >
          {paused ? (
            <>
              <Play className="w-3 h-3" />
              RESUME
            </>
          ) : (
            <>
              <Pause className="w-3 h-3" />
              PAUSE
            </>
          )}
        </button>
        <button
          onClick={clearLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold border border-gray-700/40 text-gray-400 hover:bg-gray-800 transition-all"
        >
          <Trash2 className="w-3 h-3" />
          CLEAR
        </button>
        <button
          onClick={fetchLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold border border-green-800/30 text-green-500 hover:bg-green-900/20 transition-all"
        >
          <Activity className="w-3 h-3" />
          FETCH NOW
        </button>
      </div>

      {/* ─── TERMINAL LOG VIEW ─── */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div
          ref={terminalRef}
          className="bg-[#0d141c] border border-green-800/30 rounded-lg h-[calc(100vh-250px)] min-h-[400px] overflow-y-auto p-4"
        >
          {logs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-green-800 gap-3">
              <Terminal className="w-12 h-12 animate-pulse" />
              <p className="text-sm tracking-wider">
                AWAITING INCOMING LOG STREAM...
              </p>
              <p className="text-[10px] text-green-900">
                Ensure DATADOG_API_KEY is set in .env.local
              </p>
              <p className="text-[10px] text-green-900">
                Toggle Datadog Auto-Traffic ON to generate log activity
              </p>
              <span className="inline-block w-3 h-5 bg-green-700 animate-pulse mt-2" />
            </div>
          )}

          {displayedLogs.map((log) => {
            const isError = isErrorLog(log);
            const rowBorder = isError
              ? "border-b border-red-900/10 hover:bg-red-900/5"
              : "border-b border-green-900/10 hover:bg-green-900/5";

            return (
              <div
                key={log.id}
                className={`flex items-start gap-2 py-1 px-1 rounded transition-colors ${rowBorder}`}
              >
                {/* Timestamp */}
                <span className="text-[10px] text-green-500/70 flex-shrink-0 w-[72px] flex items-center gap-1 pt-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  {formatTime(log.timestamp)}
                </span>

                {/* Status icon */}
                <span className="flex-shrink-0 pt-0.5">
                  {isError ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                  )}
                </span>

                {/* Log message */}
                <span
                  className={`text-xs leading-relaxed break-all ${
                    isError
                      ? "text-red-400 font-semibold"
                      : "text-green-400/90"
                  }`}
                >
                  {formatLogMessage(log)}
                </span>
              </div>
            );
          })}

          {/* Blinking cursor at bottom */}
          {!paused && logs.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <span className="w-2 h-4 bg-green-500 animate-pulse" />
              <span className="text-[10px] text-green-700">listening...</span>
            </div>
          )}
        </div>
      </div>

      {/* ─── LEGEND ─── */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="flex flex-wrap gap-4 text-[10px] text-green-700">
          <span className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-green-600" /> INFO / SUCCESS
          </span>
          <span className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-red-500" /> ERROR /
            EXHAUSTION
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-4 bg-green-500 animate-pulse" /> LIVE
            INDICATOR
          </span>
        </div>
      </div>
    </div>
  );
}