import Link from "next/link";
import { NotFoundPanel } from "@/components/storefront/not-found-panel";

export const metadata = {
  title: "Page not found",
};

export default function AdminNotFound() {
  return (
    <div>
      <NotFoundPanel />
      <p className="mx-auto max-w-xl px-4 pb-16 text-sm">
        <Link href="/admin" className="underline">
          Back to admin
        </Link>
      </p>
    </div>
  );
}
