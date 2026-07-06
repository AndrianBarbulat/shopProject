"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  ArrowLeft,
  CheckCircle2,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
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

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      const startTime = performance.now();
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        const latencyMs = Math.round(performance.now() - startTime);

        if (!res.ok) throw new Error(data.error || "Failed to fetch");

        const found = data.products.find(
          (p: Product) => p.id === Number(params.id)
        );
        if (!found) throw new Error("Product not found");

        setProduct(found);

        datadogLogs.logger.info("Product detail viewed", {
          route: `/product/${params.id}`,
          productId: found.id,
          productName: found.name,
          latencyMs,
        });
      } catch (err) {
        datadogLogs.logger.error("Failed to load product detail", {
          route: `/product/${params.id}`,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params.id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);

    datadogLogs.logger.info("Product added to cart from detail page", {
      productId: product.id,
      productName: product.name,
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
    handleAddToCart();
    router.push("/checkout");
  };

  // ──────── LOADING ────────
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  // ──────── NOT FOUND ────────
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Product Not Found
        </h2>
        <p className="text-gray-500 mb-6">
          The product you're looking for doesn't exist.
        </p>
        <Link href="/" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link href="/" className="hover:text-gray-900 transition-colors">
          Products
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="relative">
          <div className="aspect-square relative rounded-2xl overflow-hidden shadow-lg bg-gray-100">
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
          {/* Stock Badge */}
          <span
            className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
              product.stock > 20
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {product.stock > 20 ? "In Stock" : `Only ${product.stock} left`}
          </span>
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 mb-2">
            {product.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            {product.name}
          </h1>
          <span className="text-xs font-mono text-gray-400 mb-6">
            SKU: {product.sku}
          </span>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-4xl font-bold text-gray-900">
              ${(product.price / 100).toFixed(2)}
            </span>
            <span className="text-sm text-gray-500">USD</span>
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed mb-8">
            {product.description}
          </p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { icon: Truck, text: "Free Shipping" },
              { icon: ShieldCheck, text: "2-Year Warranty" },
              { icon: RotateCcw, text: "30-Day Returns" },
              { icon: CheckCircle2, text: "Authentic Product" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-gray-600">
                <Icon className="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 mt-auto">
            <button
              onClick={handleAddToCart}
              className="btn-outline flex items-center justify-center gap-2 flex-1"
            >
              <ShoppingCart className="w-5 h-5" />
              {addedToCart ? "Added!" : "Add to Cart"}
            </button>
            <button
              onClick={handleBuyNow}
              className="btn-primary flex items-center justify-center gap-2 flex-1"
            >
              Buy Now
            </button>
          </div>

          {/* Datadog tracking note */}
          <div className="mt-6 p-3 bg-purple-50 border border-purple-100 rounded-lg">
            <p className="text-xs text-purple-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
              RUM tracking: Product detail view recorded for funnel analysis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}