import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { releaseExpiredReservations } from "@/lib/inventory";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const released = await releaseExpiredReservations();
  return NextResponse.json({ ok: true, released });
}
