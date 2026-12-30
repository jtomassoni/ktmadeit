import { Suspense } from "react";
import { connection } from "next/server";
import { CheckoutForm } from "@/components/storefront/checkout-form";
import { listPickupMarkets } from "@/lib/markets";
import { checkoutEnabled, getBusinessSettings } from "@/lib/settings";

export const metadata = { title: "Checkout" };

async function CheckoutContent() {
  await connection();
  const settings = await getBusinessSettings();
  const pickupMarkets = await listPickupMarkets();
  return (
    <CheckoutForm
      checkoutOpen={checkoutEnabled(settings.mode)}
      pickupMarkets={pickupMarkets}
    />
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-xl px-4 py-12">Loading checkout...</p>}>
      <CheckoutContent />
    </Suspense>
  );
}
