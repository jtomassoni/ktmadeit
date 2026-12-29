import Link from "next/link";
import { ShopSearchForm } from "@/components/storefront/shop-search-form";

export function NotFoundPanel() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 md:py-24">
      <p className="text-sm tracking-[0.2em] text-forest uppercase">404</p>
      <h1 className="mt-4 font-heading text-4xl md:text-5xl">Page not found</h1>
      <p className="mt-4 text-lg text-espresso/80">
        That page isn&apos;t here. You can go back home, or search the shop for
        something else.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex h-11 items-center bg-forest px-5 text-cream"
        >
          Back to the homepage
        </Link>
      </div>
      <div className="mt-10">
        <ShopSearchForm id="not-found-search" showLabel />
      </div>
    </div>
  );
}
