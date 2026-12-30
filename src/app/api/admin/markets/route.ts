import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { createId } from "@/lib/ids";
import { parseMarketInput, uniqueMarketSlug } from "@/lib/markets";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const input = parseMarketInput(await request.json());
    const id = createId("mkt");
    await db.insert(markets).values({
      id,
      slug: await uniqueMarketSlug(input.name),
      ...input,
      boothNumber: input.boothNumber || null,
      directionsUrl: input.directionsUrl || null,
      organizerUrl: input.organizerUrl || null,
      isDemo: false,
    });
    revalidatePath("/admin/markets");
    revalidatePath("/markets");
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
