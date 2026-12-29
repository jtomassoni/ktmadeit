"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/storefront/cart-provider";
import { formatUsd } from "@/lib/money";

type CartProduct = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
};

export default function CartPage() {
  const cart = useCart();
  const [products, setProducts] = useState<CartProduct[]>([]);

  useEffect(() => {
    fetch("/api/cart/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart.items }),
    })
      .then((response) => response.json())
      .then((data: { products: CartProduct[] }) => setProducts(data.products || []))
      .catch(() => setProducts([]));
  }, [cart.items]);

  const lines = cart.items.map((item) => {
    const product = products.find((row) => row.id === item.productId);
    return { item, product };
  });
  const total = lines.reduce(
    (sum, line) => sum + (line.product?.priceCents || 0) * line.item.quantity,
    0,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">Cart</h1>
      {!cart.items.length ? (
        <p className="mt-6">
          Your cart is empty. <Link href="/shop">Shop cookies and handmade goods</Link>
        </p>
      ) : (
        <div className="mt-8 space-y-6">
          {lines.map(({ item, product }) => (
            <div key={`${item.productId}-${item.variantId || ""}`} className="flex items-center justify-between border-b border-forest/10 pb-4">
              <div>
                <p>{product?.name || "Product"}</p>
                <p className="text-sm">{product ? formatUsd(product.priceCents) : ""}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    cart.updateQuantity(item.productId, item.quantity - 1, item.variantId)
                  }
                >
                  -
                </Button>
                <span>{item.quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    cart.updateQuantity(item.productId, item.quantity + 1, item.variantId)
                  }
                >
                  +
                </Button>
              </div>
            </div>
          ))}
          <label className="block text-sm">
            Order notes
            <textarea
              className="mt-1 w-full border border-forest/20 p-2"
              value={cart.notes}
              onChange={(event) => cart.setNotes(event.target.value)}
            />
          </label>
          <label className="block text-sm">
            Gift message
            <textarea
              className="mt-1 w-full border border-forest/20 p-2"
              value={cart.giftMessage}
              onChange={(event) => cart.setGiftMessage(event.target.value)}
            />
          </label>
          <p className="text-lg">Merchandise total: {formatUsd(total)}</p>
          <Link href="/checkout" className="inline-flex h-11 items-center bg-forest px-5 text-cream">
            Checkout
          </Link>
        </div>
      )}
    </div>
  );
}
