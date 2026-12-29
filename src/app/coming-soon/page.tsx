import { Monogram } from "@/components/brand/wordmark";

export const metadata = {
  title: "Coming soon",
  description:
    "Katie Did is a small Denver shop for fresh cookies and handmade wooden goods. Coming soon.",
};

export default function ComingSoonPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <Monogram className="h-14 w-14" />
      <p className="mt-8 text-sm tracking-[0.2em] text-forest uppercase">
        Denver, Colorado
      </p>
      <h1 className="mt-5 max-w-xl text-center font-heading text-5xl leading-tight text-forest md:text-6xl">
        Who made that?
        <br />
        Katie Did.
      </h1>
      <p className="mt-6 max-w-md text-center text-lg text-espresso/80">
        Fresh cookies and handmade wooden goods from a small Denver shop.
      </p>
      <p className="mt-10 text-sm tracking-[0.18em] text-terracotta uppercase">
        Coming soon
      </p>
    </main>
  );
}
