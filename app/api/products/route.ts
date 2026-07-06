import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const startTime = performance.now();

  try {
    const { data: products, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    const latencyMs = Math.round(performance.now() - startTime);

    if (error) {
      console.error(
        JSON.stringify({
          route: "/api/products",
          method: "GET",
          error: error.message,
          code: error.code,
          latencyMs,
          timestamp: new Date().toISOString(),
        })
      );

      // If table doesn't exist yet, return specific hint
      if (error.code === "PGRST205" || error.message.includes("schema cache")) {
        return NextResponse.json(
          {
            error:
              "Products table not found. Please run the supabase-schema.sql script in the Supabase SQL Editor first.",
            code: error.code,
            hint: "Copy the contents of supabase-schema.sql and paste into your Supabase SQL Editor.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { error: "Failed to fetch products from database" },
        { status: 500 }
      );
    }

    console.log(
      JSON.stringify({
        route: "/api/products",
        method: "GET",
        productCount: products?.length ?? 0,
        latencyMs,
        timestamp: new Date().toISOString(),
        dd: {
          span_type: "supabase-query",
          operation: "GET /products",
          trace_id: null, // Injected by Datadog APM via dd-trace if configured
        },
      })
    );

    return NextResponse.json({ products });
  } catch (err) {
    console.error(
      JSON.stringify({
        route: "/api/products",
        method: "GET",
        error: err instanceof Error ? err.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })
    );
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}