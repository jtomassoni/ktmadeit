import { CartProvider } from "@/components/storefront/cart-provider";
import { StorefrontFooter } from "@/components/storefront/footer";
import { StorefrontHeader } from "@/components/storefront/header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getBusinessSettings } from "@/lib/settings";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getBusinessSettings();

  return (
    <TooltipProvider>
      <CartProvider>
        <StorefrontHeader announcement={settings.homepage.announcement} />
        <main className="flex-1">{children}</main>
        <StorefrontFooter />
        <Toaster />
      </CartProvider>
    </TooltipProvider>
  );
}
