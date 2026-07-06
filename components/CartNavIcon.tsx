"use client";

import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/lib/store";
import Link from "next/link";

export default function CartNavIcon() {
  const items = useCartStore((s) => s.items);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <Link
      href="/checkout"
      className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors group"
      aria-label={`Shopping cart with ${totalItems} items`}
    >
      <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-gray-900 transition-colors" />
      {totalItems > 0 && (
        <>
          <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 bg-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-md shadow-purple-200">
            {totalItems}
          </span>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-purple-600 bg-white px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            ${(totalPrice / 100).toFixed(2)}
          </span>
        </>
      )}
    </Link>
  );
}