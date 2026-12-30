"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/storefront/cart-provider";
import type { PickupMarket } from "@/lib/markets/shared";

type CartProduct = {
  id: string;
  name: string;
  fulfillmentTypes: string[];
};

export function CheckoutForm({
  checkoutOpen,
  pickupMarkets,
}: {
  checkoutOpen: boolean;
  pickupMarkets: PickupMarket[];
}) {
  const cart = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [cookieFulfillment, setCookieFulfillment] = useState<"LOCAL_DELIVERY" | "MARKET">(
    "LOCAL_DELIVERY",
  );
  const [woodFulfillment, setWoodFulfillment] = useState<"SHIPPING" | "MARKET">("SHIPPING");
  const [pickupMarketId, setPickupMarketId] = useState(pickupMarkets[0]?.id || "");

  useEffect(() => {
    fetch("/api/cart/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart.items }),
    })
      .then((response) => response.json())
      .then((data: { products: CartProduct[] }) => {
        setProducts(data.products || []);
        setProductsLoaded(true);
      })
      .catch(() => {
        setProducts([]);
        setProductsLoaded(true);
      });
  }, [cart.items]);

  const needsCookies = products.some((product) => product.fulfillmentTypes.includes("LOCAL_DELIVERY"));
  const needsWood = products.some((product) => product.fulfillmentTypes.includes("SHIPPING"));
  const pickupAvailable = pickupMarkets.length > 0;
  const pickupSelected =
    pickupAvailable &&
    ((needsCookies && cookieFulfillment === "MARKET") || (needsWood && woodFulfillment === "MARKET"));
  const selectedMarket = useMemo(
    () => pickupMarkets.find((market) => market.id === pickupMarketId) || pickupMarkets[0],
    [pickupMarketId, pickupMarkets],
  );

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
        cookieFulfillment: needsCookies ? cookieFulfillment : undefined,
        woodFulfillment: needsWood ? woodFulfillment : undefined,
        pickupMarketId: pickupSelected ? pickupMarketId : undefined,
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
      {!checkoutOpen ? (
        <p className="mt-4 text-sm text-espresso/80">The shop is not taking orders right now.</p>
      ) : null}
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input name="name" required placeholder="Name" />
        <Input name="email" type="email" required placeholder="Email" />

        {needsCookies ? (
          <fieldset className="space-y-2 border border-forest/10 p-4">
            <legend className="px-1 text-sm">Cookie pickup or delivery</legend>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                name="cookieFulfillment"
                checked={cookieFulfillment === "LOCAL_DELIVERY"}
                onChange={() => setCookieFulfillment("LOCAL_DELIVERY")}
              />
              Local delivery
            </label>
            {pickupAvailable ? (
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="cookieFulfillment"
                  checked={cookieFulfillment === "MARKET"}
                  onChange={() => setCookieFulfillment("MARKET")}
                />
                Pick up at a craft fair
              </label>
            ) : null}
            {cookieFulfillment === "LOCAL_DELIVERY" ? (
              <div className="space-y-2 pt-2">
                <Input name="deliveryZip" required placeholder="Delivery ZIP for cookies" />
                <Input name="deliveryAddress" required placeholder="Delivery address" />
              </div>
            ) : null}
          </fieldset>
        ) : null}

        {needsWood ? (
          <fieldset className="space-y-2 border border-forest/10 p-4">
            <legend className="px-1 text-sm">Wooden goods</legend>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                name="woodFulfillment"
                checked={woodFulfillment === "SHIPPING"}
                onChange={() => setWoodFulfillment("SHIPPING")}
              />
              Ship in the US
            </label>
            {pickupAvailable ? (
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="woodFulfillment"
                  checked={woodFulfillment === "MARKET"}
                  onChange={() => setWoodFulfillment("MARKET")}
                />
                Pick up at a craft fair
              </label>
            ) : null}
            {woodFulfillment === "SHIPPING" ? (
              <div className="space-y-2 pt-2">
                <Input name="line1" required placeholder="Shipping address" />
                <Input name="city" required placeholder="City" />
                <Input name="state" required placeholder="State" />
                <Input name="postalCode" required placeholder="ZIP" />
              </div>
            ) : null}
          </fieldset>
        ) : null}

        {pickupSelected ? (
          <fieldset className="space-y-2 border border-forest/10 p-4">
            <legend className="px-1 text-sm">Craft fair pickup</legend>
            <select
              className="h-10 w-full border px-3"
              value={pickupMarketId}
              onChange={(event) => setPickupMarketId(event.target.value)}
              required
            >
              {pickupMarkets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.label}
                </option>
              ))}
            </select>
            {selectedMarket ? (
              <p className="text-sm text-espresso/70">
                {[selectedMarket.venue, selectedMarket.address, selectedMarket.city]
                  .filter(Boolean)
                  .join(", ")}
                {selectedMarket.boothNumber ? ` · Booth ${selectedMarket.boothNumber}` : ""}
              </p>
            ) : null}
          </fieldset>
        ) : null}

        <Button
          type="submit"
          disabled={pending || !cart.items.length || !checkoutOpen || !productsLoaded}
        >
          Continue to payment
        </Button>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </form>
    </div>
  );
}
