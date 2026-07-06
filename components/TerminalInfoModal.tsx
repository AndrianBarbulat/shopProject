"use client";

import { useState } from "react";
import { Info, X, Shield, Server, RefreshCw, Filter } from "lucide-react";

export default function TerminalInfoModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-600/10 border border-green-500/30 text-green-300 hover:bg-green-600/25 hover:border-green-400/50 hover:text-green-200 transition-all text-[11px] font-semibold"
        aria-label="Terminal architecture info"
      >
        <Info className="w-3.5 h-3.5" />
        ARCHITECTURE
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative w-full max-w-xl bg-[#0d1117] border border-green-800/30 rounded-xl shadow-2xl animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-green-800/20">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-green-400" />
                <h3 className="text-sm font-bold text-white tracking-wide">
                  LIVE LOGS — TERMINAL ARCHITECTURE
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-green-900/20 transition-colors"
              >
                <X className="w-4 h-4 text-green-600" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 font-mono text-xs">
              {/* Architecture */}
              <div className="flex items-start gap-3 p-3 bg-[#161b22] border border-green-900/20 rounded-lg">
                <Server className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-200 font-semibold mb-1">Architecture</p>
                  <p className="text-gray-300 leading-relaxed">
                    React Client <span className="text-gray-500">↔</span> Next.js
                    Server Route <span className="text-gray-500">↔</span> Datadog
                    API v2
                  </p>
                  <p className="text-gray-400 mt-1">
                    The "Live Logs" terminal establishes a secure three-tier
                    data pipeline: a React client polls a Next.js API route handler
                    every 3 seconds, which authenticates against the Datadog Logs
                    API v2 search endpoint using server-side credentials.
                  </p>
                </div>
              </div>

              {/* Security */}
              <div className="flex items-start gap-3 p-3 bg-[#161b22] border border-green-900/20 rounded-lg">
                <Shield className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-200 font-semibold mb-1">
                    Security Posture
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    The Datadog Application Key (
                    <code className="text-blue-400/80 bg-blue-900/20 px-1 rounded">
                      DD-APPLICATION-KEY
                    </code>
                    ) is strictly maintained in the Node.js server environment (
                    <code className="text-blue-400/80 bg-blue-900/20 px-1 rounded">
                      /api/logs/route.ts
                    </code>
                    ). It is never exposed to the client bundle, preventing API
                    credential leakage.
                  </p>
                  <p className="text-gray-400 mt-1">
                    The frontend only communicates with the internal{" "}
                    <code className="text-blue-300 bg-blue-900/30 px-1 rounded">/api/logs</code>{" "}
                    proxy — the Datadog API key pair is server-side only.
                  </p>
                </div>
              </div>

              {/* Data Fetching */}
              <div className="flex items-start gap-3 p-3 bg-[#161b22] border border-green-900/20 rounded-lg">
                <RefreshCw className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-200 font-semibold mb-1">
                    Data Fetching
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    The client executes a 3-second long-polling loop to our secure
                    internal proxy. New log entries are{" "}
                    <span className="text-yellow-300 font-semibold">deduplicated by ID</span> and
                    appended chronologically (Datadog returns newest-first, which
                    we reverse). A rolling 200-entry cap prevents memory bloat.
                  </p>
                </div>
              </div>

              {/* Noise Filtering */}
              <div className="flex items-start gap-3 p-3 bg-[#161b22] border border-green-900/20 rounded-lg">
                <Filter className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-200 font-semibold mb-1">
                    Noise Filtering
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    The Node middleware automatically filters out{" "}
                    <code className="text-red-300 bg-red-900/30 px-1 rounded">
                      webpack-hmr
                    </code>
                    ,{" "}
                    <code className="text-red-300 bg-red-900/30 px-1 rounded">
                      __nextjs_original-stack-frame
                    </code>
                    , and self-referential{" "}
                    <code className="text-red-300 bg-red-900/30 px-1 rounded">
                      /api/logs
                    </code>{" "}
                    fetch errors to provide a clean SRE view. Only production-relevant
                    telemetry reaches the terminal.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-green-800/20 flex items-center justify-between">
              <span className="text-[10px] text-green-700 font-mono">
                SRE Operational Command — Datadog Premier Support Engineer Demo
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[10px] text-green-600 hover:text-green-400 transition-colors font-mono"
              >
                [ CLOSE ]
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}