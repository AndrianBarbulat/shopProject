"use client";

import { useEffect } from "react";
import { datadogRum } from "@datadog/browser-rum";
import { datadogLogs } from "@datadog/browser-logs";

declare global {
  interface Window {
    __datadogInitialized__?: boolean;
  }
}

export default function DatadogInit() {
  useEffect(() => {
    // Prevent double-init from React Strict Mode (dev) or HMR
    // window-level guard survives HMR where module-level variables reset
    if (typeof window !== "undefined" && window.__datadogInitialized__) return;
    if (typeof window !== "undefined") window.__datadogInitialized__ = true;

    datadogRum.init({
      applicationId: process.env.NEXT_PUBLIC_DATADOG_APPLICATION_ID || "",
      clientToken: process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN || "",
      site: process.env.NEXT_PUBLIC_DATADOG_SITE || "datadoghq.com",
      service: process.env.NEXT_PUBLIC_DATADOG_SERVICE || "shop-ecommerce-demo",
      env: process.env.NEXT_PUBLIC_DATADOG_ENV || "dev",
      version: process.env.NEXT_PUBLIC_DATADOG_VERSION || "1.0.0",
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100,
      trackUserInteractions: true,
      trackResources: true,
      trackLongTasks: true,
      defaultPrivacyLevel: "mask-user-input",
    });

    datadogLogs.init({
      clientToken: process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN || "",
      site: process.env.NEXT_PUBLIC_DATADOG_SITE || "datadoghq.com",
      service: process.env.NEXT_PUBLIC_DATADOG_SERVICE || "shop-ecommerce-demo",
      env: process.env.NEXT_PUBLIC_DATADOG_ENV || "dev",
      version: process.env.NEXT_PUBLIC_DATADOG_VERSION || "1.0.0",
      forwardErrorsToLogs: true,
      sessionSampleRate: 100,
    });

    console.log("[Datadog] RUM & Logs initialized for", process.env.NEXT_PUBLIC_DATADOG_SERVICE);
  }, []);

  return null;
}
