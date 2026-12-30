import Link from "next/link";
import { getSession } from "@/lib/auth/session";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/markets", label: "Craft fairs" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <div className="min-h-full bg-cream">
      {session ? (
        <header className="border-b border-forest/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4 text-sm">
            <Link href="/admin" className="font-heading text-xl">
              Katie Did admin
            </Link>
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
            <Link href="/" className="ml-auto">
              View site
            </Link>
          </div>
        </header>
      ) : null}
      {children}
    </div>
  );
}
