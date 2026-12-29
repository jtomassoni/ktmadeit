import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function StorefrontFooter() {
  return (
    <footer className="mt-auto border-t border-forest/10 bg-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <Wordmark />
          <p className="mt-3 text-sm text-espresso/70">
            Fresh cookies and useful things made in Denver.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/shop">Shop</Link>
          <Link href="/denver-cookie-delivery">Cookie delivery</Link>
          <Link href="/markets">Find us</Link>
          <Link href="/blog">Journal</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/delivery">Delivery</Link>
          <Link href="/shipping">Shipping</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/returns">Returns</Link>
          <Link href="/accessibility">Accessibility</Link>
          <p className="pt-2 text-espresso/70">Denver, Colorado</p>
        </div>
      </div>
    </footer>
  );
}
