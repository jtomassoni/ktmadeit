import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { restockProduct } from "@/lib/inventory";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as { productId: string; quantity: number };
  await restockProduct({
    productId: body.productId,
    quantity: body.quantity,
    administratorId: session.user.id,
  });
  return NextResponse.json({ ok: true });
}
