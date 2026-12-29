"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RestockForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState("6");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await fetch("/api/admin/inventory/restock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: Number(quantity) }),
    });
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex gap-2">
      <Input
        type="number"
        min="1"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
      />
      <Button type="submit">Restock</Button>
    </form>
  );
}
