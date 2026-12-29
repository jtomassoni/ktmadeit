import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { createId } from "@/lib/ids";

const schema = z.object({
  email: z.string().email(),
  consent: z.literal(true),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Email and consent are required." },
      { status: 400 },
    );
  }

  await db
    .insert(subscribers)
    .values({
      id: createId("sub"),
      email: parsed.data.email.toLowerCase(),
      consent: true,
      source: "website",
    })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true });
}
