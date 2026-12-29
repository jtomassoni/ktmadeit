import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { makers } from "@/db/schema";

export default async function MakerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [maker] = await db.select().from(makers).where(eq(makers.slug, slug)).limit(1);
  if (!maker || !maker.isPublic) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{maker.name}</h1>
      <p className="mt-2 text-sm">{maker.role}</p>
      <p className="mt-6">{maker.bio}</p>
    </article>
  );
}
