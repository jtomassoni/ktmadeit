"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/storefront/cart-provider";

export default function CheckoutPage() {
  const cart = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        name: form.get("name"),
        deliveryZip: form.get("deliveryZip"),
        deliveryAddress: form.get("deliveryAddress"),
        shippingAddress: {
          line1: form.get("line1"),
          city: form.get("city"),
          state: form.get("state"),
          postalCode: form.get("postalCode"),
        },
        notes: cart.notes,
        giftMessage: cart.giftMessage,
        items: cart.items,
      }),
    });
    const data = (await response.json()) as { error?: string; checkoutUrl?: string };
    setPending(false);
    if (!response.ok || !data.checkoutUrl) {
      setError(data.error || "Checkout is unavailable.");
      return;
    }
    window.location.href = data.checkoutUrl;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-heading text-4xl">Checkout</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <Input name="name" required placeholder="Name" />
        <Input name="email" type="email" required placeholder="Email" />
        <Input name="deliveryZip" placeholder="Delivery ZIP for cookies" />
        <Input name="deliveryAddress" placeholder="Delivery address" />
        <Input name="line1" placeholder="Shipping address" />
        <Input name="city" placeholder="City" />
        <Input name="state" placeholder="State" />
        <Input name="postalCode" placeholder="ZIP" />
        <Button type="submit" disabled={pending || !cart.items.length}>
          Continue to payment
        </Button>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </form>
    </div>
  );
}
