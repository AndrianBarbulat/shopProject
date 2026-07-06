"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Activity, Zap, ZapOff } from "lucide-react";
import { datadogLogs } from "@datadog/browser-logs";

export default function TrafficGenerator() {
  const [enabled, setEnabled] = useState(true);
  const [hitCount, setHitCount] = useState(0);
  const hitCountRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fireRequest = useCallback(() => {
    const endpoints: readonly string[] = ["/api/products", "/api/checkout"];
    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    const method = endpoint === "/api/checkout" ? "POST" : "GET";

    const options: RequestInit =
      method === "POST"
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: "AutoPilot Bot",
              email: "bot@datadog-demo.com",
              cardLast4: "4242",
              items: [{ id: 1, quantity: 1 }],
              total: Math.floor(Math.random() * 5000) + 500,
            }),
          }
        : { method: "GET" };

    fetch(endpoint, options)
      .then((res) => {
        hitCountRef.current += 1;
        setHitCount(hitCountRef.current);

        datadogLogs.logger.info("Auto-pilot traffic hit", {
          endpoint,
          method,
          status: res.status,
          hitNumber: hitCountRef.current,
        });
      })
      .catch((err) => {
        datadogLogs.logger.warn("Auto-pilot traffic error", {
          endpoint,
          method,
          error: err instanceof Error ? err.message : "fetch failed",
        });
      });

    console.log(
      `[TrafficGenerator] Auto-pilot hit ${endpoint} (${hitCountRef.current + 1} total requests)`
    );
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const scheduleNext = () => {
      const delay = 5000 + Math.random() * 3000;
      timerRef.current = setTimeout(() => {
        fireRequest();
        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [enabled, fireRequest]);

  return (
    <div className="fixed bottom-4 left-4 z-40 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-gray-200 rounded-full px-4 py-2 shadow-lg">
      <button
        onClick={() => {
          setEnabled(!enabled);
          if (!enabled) {
            console.log(
              "[TrafficGenerator] Auto-pilot traffic STARTED — seeding Datadog dashboards."
            );
          } else {
            console.log("[TrafficGenerator] Auto-pilot traffic STOPPED.");
          }
        }}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
          enabled
            ? "bg-green-500 text-white shadow-md shadow-green-200"
            : "bg-gray-200 text-gray-600"
        }`}
      >
        {enabled ? (
          <Zap className="w-3.5 h-3.5" />
        ) : (
          <ZapOff className="w-3.5 h-3.5" />
        )}
        Datadog Auto-Traffic: {enabled ? "ON" : "OFF"}
      </button>
      {enabled && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Activity className="w-3 h-3 animate-pulse text-green-500" />
          <span className="font-mono">{hitCount}</span>
        </div>
      )}
    </div>
  );
}