import { NextResponse } from "next/server";
import { recordShortLinkEvent, resolveShortLink } from "@/lib/short-links";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ alias: string }> },
) {
  const { alias } = await params;
  const link = await resolveShortLink("CAMPAIGN", alias);
  if (!link) return NextResponse.redirect(new URL("/", request.url));
  await recordShortLinkEvent({
    shortLinkId: link.id,
    destinationPath: link.destinationPath,
    ip: request.headers.get("x-forwarded-for"),
    userAgent: request.headers.get("user-agent"),
    referrer: request.headers.get("referer"),
  });
  return NextResponse.redirect(new URL(link.destinationPath, request.url), 302);
}
