import { CartProvider } from "@/components/storefront/cart-provider";
import { StorefrontFooter } from "@/components/storefront/footer";
import { StorefrontHeader } from "@/components/storefront/header";
import { getBusinessSettings } from "@/lib/settings";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getBusinessSettings();

  return (
    <CartProvider>
      <StorefrontHeader
        announcement={settings.homepage.announcement}
        mode={settings.mode}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter />
    </CartProvider>
  );
}
