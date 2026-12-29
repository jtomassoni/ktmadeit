import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { authors, blogPosts } from "@/db/schema";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  if (!post || post.status !== "PUBLISHED") notFound();
  const author = post.authorId
    ? (await db.select().from(authors).where(eq(authors.id, post.authorId)).limit(1))[0]
    : null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{post.title}</h1>
      {author ? <p className="mt-3 text-sm">By {author.name}</p> : null}
      <div
        className="prose mt-8 max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}
