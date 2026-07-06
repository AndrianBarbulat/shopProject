import { NextRequest, NextResponse } from "next/server";

interface CheckoutPayload {
  name: string;
  email: string;
  cardLast4: string;
  items: { id: number; quantity: number }[];
  total: number;
}

export async function POST(request: NextRequest) {
  const startTime = performance.now();
  const traceId = request.headers.get("x-datadog-trace-id") || "no-trace";

  let payload: CheckoutPayload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  console.log(
    JSON.stringify({
      route: "/api/checkout",
      method: "POST",
      event: "checkout-initiated",
      customer: {
        name: payload.name,
        email: payload.email,
        cardLast4: payload.cardLast4,
      },
      items: payload.items,
      totalCents: payload.total,
      totalFormatted: `$${(payload.total / 100).toFixed(2)}`,
      timestamp: new Date().toISOString(),
    })
  );

  // ─────────────────────────────────────────────────────────
  // SIMULATED BACKEND VALIDATION LATENCY
  // 1200ms delay creates a visible block on Datadog APM
  // Flame Graphs — simulates payment gateway authorization
  // ─────────────────────────────────────────────────────────
  console.log(
    JSON.stringify({
      route: "/api/checkout",
      span: "payment-gateway-authorization",
      durationMs: 1200,
      note: "Simulated enterprise backend bottleneck for APM demo",
    })
  );

  await new Promise((resolve) => setTimeout(resolve, 1200));

  // ─────────────────────────────────────────────────────────
  // DELIBERATE 15% FAILURE RATE
  // Seeds Datadog Error Tracking & Log Management dashboards
  // ─────────────────────────────────────────────────────────
  const shouldFail = Math.random() < 0.15;

  const latencyMs = Math.round(performance.now() - startTime);

  if (shouldFail) {
    console.error(
      "Database connection pool exhausted during payment gateway authorization."
    );
    console.error(
      JSON.stringify({
        route: "/api/checkout",
        method: "POST",
        status: 500,
        error:
          "Database connection pool exhausted during payment gateway authorization.",
        errorType: "POOL_EXHAUSTION",
        customer: payload.email,
        totalCents: payload.total,
        latencyMs,
        timestamp: new Date().toISOString(),
        dd: { trace_id: traceId },
      })
    );

    return NextResponse.json(
      {
        error:
          "Payment processing failed due to a temporary backend issue. Please try again.",
        code: "PAYMENT_GATEWAY_TIMEOUT",
        latencyMs,
      },
      { status: 500 }
    );
  }

  // ─────────────────────────────────────────────────────────
  // SUCCESS PATH
  // ─────────────────────────────────────────────────────────
  const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;

  console.log(
    JSON.stringify({
      route: "/api/checkout",
      method: "POST",
      status: 201,
      event: "checkout-complete",
      transactionId,
      customer: {
        name: payload.name,
        email: payload.email,
        cardLast4: payload.cardLast4,
      },
      items: payload.items,
      totalCents: payload.total,
      totalFormatted: `$${(payload.total / 100).toFixed(2)}`,
      latencyMs,
      timestamp: new Date().toISOString(),
      dd: { trace_id: traceId },
    })
  );

  return NextResponse.json(
    {
      success: true,
      transactionId,
      message: `Payment of $${(payload.total / 100).toFixed(2)} processed successfully.`,
      latencyMs,
    },
    { status: 201 }
  );
}