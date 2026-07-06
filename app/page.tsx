"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, TrendingUp, Star, Package } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { datadogLogs } from "@datadog/browser-logs";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  sku: string;
  stock: number;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const fetchProducts = async () => {
      const startTime = performance.now();
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        const latencyMs = Math.round(performance.now() - startTime);

        if (!res.ok) throw new Error(data.error || "Failed to fetch");

        setProducts(data.products);

        datadogLogs.logger.info("Product listing loaded", {
          route: "/",
          productCount: data.products.length,
          latencyMs,
        });
      } catch (err) {
        const latencyMs = Math.round(performance.now() - startTime);
        setError(err instanceof Error ? err.message : "Unknown error");

        datadogLogs.logger.error("Failed to load products", {
          route: "/",
          error: err instanceof Error ? err.message : "Unknown error",
          latencyMs,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });

    datadogLogs.logger.info("Product added to cart", {
      productId: product.id,
      productName: product.name,
      productPrice: product.price,
    });
  };

  // ──────── LOADING SKELETON ────────
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 space-y-4">
                <div className="aspect-square bg-gray-200 rounded-lg" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-6 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ──────── ERROR STATE ────────
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Package className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-800 mb-2">
            Failed to load products
          </h2>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ──────── PRODUCT GRID ────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Banner */}
      <div className="mb-12 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-8 sm:p-12 text-white shadow-xl shadow-purple-200/50">
        <div className="flex items-center gap-3 mb-3">
          <TrendingUp className="w-6 h-6" />
          <span className="text-sm font-semibold uppercase tracking-wide opacity-80">
            Premium Tech Collection
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">
          Engineered for Excellence
        </h1>
        <p className="text-purple-100 text-lg max-w-xl">
          Curated selection of professional-grade hardware. Every product
          tracked end-to-end with Datadog observability.
        </p>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">All Products</h2>
          <p className="text-sm text-gray-500 mt-1">
            {products.length} products available
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Star className="w-3.5 h-3.5 text-purple-500" />
          RUM Session Recorded
        </div>
      </div>

      {/* Product Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="card group flex flex-col p-0 overflow-hidden"
          >
            {/* Image */}
            <Link href={`/product/${product.id}`} className="relative">
              <div className="aspect-square relative overflow-hidden">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              {/* Category Badge */}
              <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[10px] font-semibold uppercase tracking-wider text-gray-600 px-2.5 py-1 rounded-full">
                {product.category}
              </span>
            </Link>

            {/* Details */}
            <div className="p-5 flex flex-col flex-1">
              <span className="text-[10px] font-mono text-gray-400 mb-1">
                SKU: {product.sku}
              </span>
              <Link href={`/product/${product.id}`}>
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-purple-600 transition-colors">
                  {product.name}
                </h3>
              </Link>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                {product.description}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-gray-900">
                  ${(product.price / 100).toFixed(2)}
                </span>
                <button
                  onClick={() => handleAddToCart(product)}
                  className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all active:scale-95 shadow-md shadow-purple-200"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}