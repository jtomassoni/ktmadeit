"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MarketSaleForm({ marketId }: { marketId: string }) {
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/markets/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        marketId,
        productId: form.get("productId"),
        quantity: Number(form.get("quantity") || 1),
        paymentMethod: form.get("paymentMethod"),
        idempotencyKey: `${marketId}-${Date.now()}`,
      }),
    });
    setMessage(response.ok ? "Sale recorded." : "Could not record sale.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-2 md:grid-cols-4">
      <Input name="productId" placeholder="Product ID" required />
      <Input name="quantity" type="number" defaultValue={1} />
      <select name="paymentMethod" className="h-10 border px-2">
        <option value="CASH">Cash</option>
        <option value="CARD">External card</option>
      </select>
      <Button type="submit">Record sale</Button>
      {message ? <p className="text-sm md:col-span-4">{message}</p> : null}
    </form>
  );
}
