import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts, blogTopics } from "@/db/schema";

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [topic] = await db.select().from(blogTopics).where(eq(blogTopics.slug, slug)).limit(1);
  if (!topic) notFound();
  const posts = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.topicId, topic.id));

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{topic.name}</h1>
      <div className="mt-8 space-y-4">
        {posts
          .filter((post) => post.status === "PUBLISHED")
          .map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="block">
              {post.title}
            </Link>
          ))}
      </div>
    </div>
  );
}
