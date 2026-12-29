"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { useCart } from "@/components/storefront/cart-provider";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop/cookies", label: "Cookies" },
  { href: "/shop/woodworking", label: "Handmade Goods" },
  { href: "/markets", label: "Find Us" },
  { href: "/about", label: "Our Story" },
];

export function StorefrontHeader({
  announcement,
  mode,
}: {
  announcement?: string;
  mode?: string;
}) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const underConstruction =
    mode === "PRELAUNCH"
      ? "This shop is still under construction. You can look around, but ordering is not open yet."
      : "";

  return (
    <header className="border-b border-forest/10 bg-cream">
      {underConstruction ? (
        <p className="bg-forest px-4 py-2 text-center text-sm text-cream">
          {underConstruction}
        </p>
      ) : null}
      {announcement ? (
        <p className="bg-terracotta px-4 py-2 text-center text-sm text-white">
          {announcement}
        </p>
      ) : null}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Wordmark />
        <nav className="hidden items-center gap-6 text-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-forest">
              {link.label}
            </Link>
          ))}
          <Link href="/cart" className="inline-flex items-center gap-2">
            <ShoppingBag className="size-4" />
            Cart{count ? ` (${count})` : ""}
          </Link>
        </nav>
        <div className="flex items-center gap-3 md:hidden">
          <Link href="/cart" aria-label="Cart" className="relative">
            <ShoppingBag className="size-5" />
            {count ? (
              <span className="absolute -right-2 -top-2 text-xs">{count}</span>
            ) : null}
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-forest/10 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
