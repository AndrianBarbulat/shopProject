"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CreditCard,
  User,
  Mail,
  Lock,
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useCartStore } from "@/lib/store";
import { datadogLogs } from "@datadog/browser-logs";
import { datadogRum } from "@datadog/browser-rum";

export default function CheckoutPage() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice, totalItems } =
    useCartStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    paymentMethod: "cash",
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
    transactionId?: string;
  } | null>(null);

  const handleFieldChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setResult(null);

    const payload = {
      name: form.name,
      email: form.email,
      cardLast4: form.paymentMethod === "cash" ? "0000" : "9999",
      items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
      total: totalPrice(),
    };

    const checkoutStartTime = performance.now();

    datadogRum.addAction("checkout_initiated", {
      cart_total: totalPrice() / 100,
      item_count: items.length,
      customer_tier: "premium",
    });

    datadogLogs.logger.info("Checkout initiated", {
      itemCount: payload.items.length,
      totalCents: payload.total,
      customerEmail: payload.email,
    });

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      const latencyMs = Math.round(performance.now() - checkoutStartTime);

      if (!res.ok) {
        setResult({
          type: "error",
          message:
            data.error ||
            "Payment processing failed due to a temporary backend issue.",
        });

        datadogLogs.logger.error("Checkout failed with error", {
          status: res.status,
          error: data.error,
          code: data.code,
          latencyMs,
          customerEmail: payload.email,
        });
      } else {
        setResult({
          type: "success",
          message: data.message,
          transactionId: data.transactionId,
        });

        datadogLogs.logger.info("Checkout completed successfully", {
          transactionId: data.transactionId,
          latencyMs,
          totalCents: payload.total,
        });

        clearCart();
      }
    } catch (err) {
      setResult({
        type: "error",
        message:
          "Network error. Please check your connection and try again.",
      });

      datadogLogs.logger.error("Checkout network error", {
        error: err instanceof Error ? err.message : "Unknown network error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ─── EMPTY CART STATE ───
  if (items.length === 0 && !result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-16">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Your Cart is Empty
          </h1>
          <p className="text-gray-500 mb-8">
            Add some premium tech to your cart and come back here to checkout.
          </p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  // ─── SUCCESS STATE ───
  if (result?.type === "success") {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8 sm:p-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-600 mb-4">{result.message}</p>
          {result.transactionId && (
            <p className="text-xs font-mono text-gray-400 bg-gray-50 rounded-lg px-4 py-2 inline-block mb-8">
              Transaction ID: {result.transactionId}
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="btn-primary">
              Continue Shopping
            </Link>
          </div>
          <div className="mt-8 p-3 bg-purple-50 border border-purple-100 rounded-lg text-left">
            <p className="text-xs text-purple-700">
              <strong>Datadog APM:</strong> This transaction was traced
              end-to-end. Check the APM flame graph for the 1200ms
              "payment-gateway-authorization" span and structured
              logs in Log Explorer.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ─── ORDER SUMMARY (2/5) ─── */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <div className="card sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-purple-600" />
              Order Summary ({totalItems()} items)
            </h2>

            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      ${(item.price / 100).toFixed(2)} each
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="p-0.5 rounded hover:bg-gray-200 transition-colors"
                      >
                        <Minus className="w-3 h-3 text-gray-500" />
                      </button>
                      <span className="text-xs font-semibold text-gray-700 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="p-0.5 rounded hover:bg-gray-200 transition-colors"
                      >
                        <Plus className="w-3 h-3 text-gray-500" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${(totalPrice() / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>${(totalPrice() / 100).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── CHECKOUT FORM (3/5) ─── */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-purple-600" />
              Payment Details
            </h2>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "cash", label: "💵 Pay in Cash", desc: "Demo — no card needed" },
                  { value: "card", label: "💳 Pay in Person with Card", desc: "Demo — card on delivery" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleFieldChange("paymentMethod", opt.value)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      form.paymentMethod === opt.value
                        ? "border-purple-500 bg-purple-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Error Alert */}
            {result?.type === "error" && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800">
                    Payment Failed
                  </p>
                  <p className="text-sm text-red-600 mt-0.5">
                    {result.message}
                  </p>
                  <p className="text-xs text-red-400 mt-2 font-mono">
                    This may be the 15% simulated error rate. Check Datadog
                    Error Tracking.
                  </p>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Pay ${(totalPrice() / 100).toFixed(2)}
                </>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center">
              🔒 Demo checkout — no real payment is processed. All transactions
              are traced end-to-end via Datadog APM & Logs.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}