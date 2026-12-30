import Link from "next/link";
import { ne } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

export default async function AdminBlogPage() {
  await requireAdmin();
  const posts = await db.select().from(blogPosts).where(ne(blogPosts.status, "ARCHIVED"));
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-heading text-4xl">Blog</h1>
      <div className="mt-6 space-y-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/admin/blog/${post.id}`} className="block border border-forest/10 p-4">
            <p>{post.title}</p>
            <p className="text-sm">{post.status}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
