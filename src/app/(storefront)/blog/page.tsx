import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.status, "PUBLISHED"))
    .orderBy(desc(blogPosts.publishedAt));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">Journal</h1>
      <div className="mt-8 space-y-8">
        {posts.length ? (
          posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="block">
              <h2 className="font-heading text-2xl">{post.title}</h2>
              <p className="mt-2 text-espresso/75">{post.excerpt}</p>
            </Link>
          ))
        ) : (
          <p>The first articles are still in review.</p>
        )}
      </div>
    </div>
  );
}
