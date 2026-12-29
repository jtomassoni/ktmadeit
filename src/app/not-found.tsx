import { CartProvider } from "@/components/storefront/cart-provider";
import { StorefrontFooter } from "@/components/storefront/footer";
import { StorefrontHeader } from "@/components/storefront/header";
import { NotFoundPanel } from "@/components/storefront/not-found-panel";
import { getBusinessSettings } from "@/lib/settings";

export const metadata = {
  title: "Page not found",
};

export default async function NotFound() {
  const settings = await getBusinessSettings();

  return (
    <CartProvider>
      <StorefrontHeader
        announcement={settings.homepage.announcement}
        mode={settings.mode}
      />
      <main className="flex-1">
        <NotFoundPanel />
      </main>
      <StorefrontFooter />
    </CartProvider>
  );
}
