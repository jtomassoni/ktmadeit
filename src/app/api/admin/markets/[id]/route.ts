import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { parseMarketInput, uniqueMarketSlug } from "@/lib/markets";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const [existing] = await db.select().from(markets).where(eq(markets.id, id)).limit(1);
  if (!existing) return NextResponse.json({ error: "Craft fair not found" }, { status: 404 });

  try {
    const input = parseMarketInput(await request.json());
    await db
      .update(markets)
      .set({
        ...input,
        slug: await uniqueMarketSlug(input.name, id),
        boothNumber: input.boothNumber || null,
        directionsUrl: input.directionsUrl || null,
        organizerUrl: input.organizerUrl || null,
        updatedAt: new Date(),
      })
      .where(eq(markets.id, id));
    revalidatePath("/admin/markets");
    revalidatePath(`/admin/markets/${id}`);
    revalidatePath("/markets");
    revalidatePath(`/markets/${existing.slug}`);
    revalidatePath("/");
    revalidatePath("/checkout");
    return NextResponse.json({ id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save craft fair" },
      { status: 400 },
    );
  }
}
