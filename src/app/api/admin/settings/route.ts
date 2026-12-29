import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { getBusinessSettings, setSetting } from "@/lib/settings";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const current = await getBusinessSettings();
  await setSetting("business", {
    ...current,
    mode: body.mode,
    homepage: {
      ...current.homepage,
      announcement: body.announcement || "",
      meetKatie: body.meetKatie || current.homepage.meetKatie,
    },
    delivery: {
      ...current.delivery,
      zipCodes: body.zipCodes || [],
    },
  });
  return NextResponse.json({ ok: true });
}
