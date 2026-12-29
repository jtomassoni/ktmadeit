import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { authors, blogPosts } from "@/db/schema";
import Link from "next/link";

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [author] = await db.select().from(authors).where(eq(authors.slug, slug)).limit(1);
  if (!author) notFound();
  const posts = await db.select().from(blogPosts).where(eq(blogPosts.authorId, author.id));

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{author.name}</h1>
      <p className="mt-4">{author.bio}</p>
      <div className="mt-8 space-y-3">
        {posts
          .filter((post) => post.status === "PUBLISHED")
          .map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="block">
              {post.title}
            </Link>
          ))}
      </div>
    </article>
  );
}
