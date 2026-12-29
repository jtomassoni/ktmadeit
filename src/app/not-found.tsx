import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-heading text-4xl">Page not found</h1>
      <p className="mt-4">That page isn&apos;t here. The shop still is.</p>
      <Link href="/" className="mt-6 inline-block underline">
        Back home
      </Link>
    </div>
  );
}
