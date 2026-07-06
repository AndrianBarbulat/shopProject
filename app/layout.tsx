import type { Metadata } from "next";
import { Inter } from "next/font/google";
import DatadogInit from "@/components/DatadogInit";
import ObservabilityDrawer from "@/components/ObservabilityDrawer";
import TrafficGenerator from "@/components/TrafficGenerator";
import CartNavIcon from "@/components/CartNavIcon";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TechShop — Datadog Observability Demo",
  description:
    "Premium e-commerce demo showcasing Datadog RUM, APM, Log Management, and Error Tracking for Premier Support Engineer interviews.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex flex-col min-h-screen`}>
        <DatadogInit />
        <TrafficGenerator />

        {/* ──────── NAVBAR ──────── */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
              <Link
                href="/"
                className="flex items-center gap-2.5 group"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-purple-200">
                  <span className="text-white font-bold text-sm">TS</span>
                </div>
                <span className="text-lg font-bold text-gray-900 tracking-tight">
                  Tech<span className="text-purple-600">Shop</span>
                </span>
              </Link>

              {/* Nav Links */}
              <nav className="hidden sm:flex items-center gap-6">
                <Link
                  href="/"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Products
                </Link>
                <Link
                  href="/checkout"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Checkout
                </Link>
                <Link
                  href="/observability"
                  className="text-sm font-medium text-green-600 hover:text-green-800 transition-colors flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Live Logs
                </Link>
              </nav>

              {/* Right Side */}
              <div className="flex items-center gap-3">
                <CartNavIcon />
                <ObservabilityDrawer />

                {/* Datadog indicator dot */}
                <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 border border-purple-200 rounded-full">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-semibold text-purple-600 uppercase tracking-wide">
                    Datadog Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ──────── MAIN CONTENT ──────── */}
        <main className="flex-1">{children}</main>

        {/* ──────── FOOTER ──────── */}
        <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
              <p>
                &copy; {new Date().getFullYear()} TechShop — Datadog Premier
                Support Engineer Interview Demo
              </p>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                  RUM Active
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                  APM Active
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Logs Active
                </span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}