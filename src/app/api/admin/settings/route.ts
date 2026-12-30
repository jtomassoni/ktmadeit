import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import {
  getBusinessSettings,
  setSetting,
  type BusinessMode,
} from "@/lib/settings";

const MODES: BusinessMode[] = ["PRELAUNCH", "OPEN", "COOKIES_PAUSED", "VACATION"];

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const current = await getBusinessSettings();
  const mode = MODES.includes(body.mode) ? body.mode : current.mode;
  await setSetting("business", {
    ...current,
    mode,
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
