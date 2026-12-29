import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { ArticleEditor } from "@/components/admin/article-editor";

export default async function AdminArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  if (!post) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-heading text-4xl">Edit article</h1>
      <ArticleEditor post={post} />
    </div>
  );
}
