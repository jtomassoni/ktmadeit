"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };

export function ProductEditor({
  categories,
  makers,
  product,
}: {
  categories: Option[];
  makers: Option[];
  product?: {
    id: string;
    name: string;
    priceCents: number;
    shortDescription: string;
    inventoryQuantity: number;
    categoryId: string;
    makerId: string;
    status: string;
  };
}) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PATCH" : "POST",
      body: form,
    });
    const data = (await response.json()) as { error?: string; id?: string };
    if (!response.ok) {
      setError(data.error || "Could not save product");
      return;
    }
    router.push(`/admin/products/${data.id || product?.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-3">
      <Input name="name" required defaultValue={product?.name} placeholder="Product name" />
      <Input
        name="price"
        required
        type="number"
        step="0.01"
        defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""}
        placeholder="Price"
      />
      <Input
        name="inventoryQuantity"
        type="number"
        defaultValue={product?.inventoryQuantity ?? 0}
        placeholder="Quantity"
      />
      <select name="categoryId" defaultValue={product?.categoryId} className="h-10 w-full border px-3">
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <select name="makerId" defaultValue={product?.makerId} className="h-10 w-full border px-3">
        {makers.map((maker) => (
          <option key={maker.id} value={maker.id}>
            {maker.name}
          </option>
        ))}
      </select>
      <Textarea
        name="shortDescription"
        defaultValue={product?.shortDescription}
        placeholder="Short description"
      />
      <Input name="photo" type="file" accept="image/*" capture="environment" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publish" defaultChecked={product?.status === "PUBLISHED"} />
        Publish
      </label>
      <Button type="submit">Save product</Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </form>
  );
}
