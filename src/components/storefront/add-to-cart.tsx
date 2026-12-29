"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/storefront/cart-provider";

export function AddToCart({
  productId,
  disabled,
  disabledLabel = "Unavailable right now",
  variants,
}: {
  productId: string;
  disabled?: boolean;
  disabledLabel?: string;
  variants?: Array<{ id: string; name: string }>;
}) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(variants?.[0]?.id);
  const [added, setAdded] = useState(false);

  return (
    <div className="space-y-3">
      {variants && variants.length > 1 ? (
        <select
          className="h-10 w-full border border-forest/20 bg-white px-3"
          value={variantId}
          onChange={(event) => setVariantId(event.target.value)}
        >
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.name}
            </option>
          ))}
        </select>
      ) : null}
      <Button
        type="button"
        disabled={disabled}
        onClick={() => {
          addItem({ productId, variantId, quantity: 1 });
          setAdded(true);
        }}
      >
        {disabled ? disabledLabel : added ? "Added to cart" : "Add to cart"}
      </Button>
    </div>
  );
}
