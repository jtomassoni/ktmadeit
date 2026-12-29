import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  await db
    .update(blogPosts)
    .set({
      title: body.title,
      excerpt: body.excerpt,
      content: body.content,
      status: body.status,
      publishedAt: body.status === "PUBLISHED" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.id, id));
  return NextResponse.json({ ok: true });
}
