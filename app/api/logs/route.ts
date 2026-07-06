import { NextResponse } from "next/server";

const DATADOG_SITE = process.env.NEXT_PUBLIC_DATADOG_SITE || "datadoghq.com";
const DATADOG_SERVICE = process.env.NEXT_PUBLIC_DATADOG_SERVICE || "shop-ecommerce-demo";

export async function GET() {
  const apiKey = process.env.DATADOG_API_KEY?.replace(/^"|"$/g, "");
  const appKey = process.env.DATADOG_APPLICATION_KEY?.replace(/^"|"$/g, "");

  if (!apiKey || !appKey) {
    return NextResponse.json(
      {
        error: "Datadog API credentials not configured",
        hint: "Set DATADOG_API_KEY and DATADOG_APPLICATION_KEY in .env.local",
      },
      { status: 500 }
    );
  }

  try {
    const body = {
      filter: {
        query: `service:${DATADOG_SERVICE} OR @error:* OR @status:error`,
        from: "now-5m",
        to: "now",
      },
      page: { limit: 50 },
      sort: "-timestamp",
    };

    const response = await fetch(
      `https://api.${DATADOG_SITE}/api/v2/logs/events/search`,
      {
        method: "POST",
        headers: {
          "DD-API-KEY": apiKey,
          "DD-APPLICATION-KEY": appKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        JSON.stringify({
          route: "/api/logs",
          status: response.status,
          error: errorText,
          timestamp: new Date().toISOString(),
        })
      );
      return NextResponse.json(
        {
          error: `Datadog API returned ${response.status}`,
          detail: errorText.slice(0, 200),
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    const logs = (data.data ?? []).map(
      (entry: { id: string; attributes?: { message?: string; status?: string; timestamp?: string; tags?: string[]; service?: string } }) => ({
        id: entry.id,
        message: entry.attributes?.message ?? "(no message)",
        status: entry.attributes?.status ?? "info",
        timestamp: entry.attributes?.timestamp ?? new Date().toISOString(),
        tags: entry.attributes?.tags ?? [],
        service: entry.attributes?.service ?? DATADOG_SERVICE,
      })
    );

    return NextResponse.json({ logs, total: logs.length });
  } catch (err) {
    console.error(
      JSON.stringify({
        route: "/api/logs",
        error: err instanceof Error ? err.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })
    );
    return NextResponse.json(
      { error: "Failed to fetch logs from Datadog" },
      { status: 500 }
    );
  }
}