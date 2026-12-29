import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { contactInquiries } from "@/db/schema";
import { createId } from "@/lib/ids";
import { sendEmail } from "@/lib/mail/send";
import { env } from "@/lib/env";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  message: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete the form." }, { status: 400 });
  }

  await db.insert(contactInquiries).values({
    id: createId("inq"),
    ...parsed.data,
  });

  if (env.ORDER_NOTIFICATION_EMAILS) {
    await sendEmail({
      to: env.ORDER_NOTIFICATION_EMAILS.split(",")[0]!,
      subject: "New contact inquiry",
      text: `${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}`,
      html: `<p>${parsed.data.name} (${parsed.data.email})</p><p>${parsed.data.message}</p>`,
    });
  }

  await sendEmail({
    to: parsed.data.email,
    subject: "We got your note",
    text: "Thanks for writing to Katie Did. We'll reply soon.",
    html: "<p>Thanks for writing to Katie Did. We'll reply soon.</p>",
  });

  return NextResponse.json({ ok: true });
}
