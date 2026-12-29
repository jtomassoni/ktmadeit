import { Resend } from "resend";
import { env, hasResend, isProduction } from "@/lib/env";
import { writeLocalMail } from "@/lib/mail/local-outbox";

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendEmail(input: SendEmailInput) {
  const to =
    !isProduction() && env.DEVELOPMENT_EMAIL_OVERRIDE
      ? env.DEVELOPMENT_EMAIL_OVERRIDE
      : input.to;

  if (!hasResend() || !isProduction()) {
    await writeLocalMail({ ...input, to });
    return { id: "local", mocked: true };
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: env.EMAIL_REPLY_TO || undefined,
    headers: {
      "X-Entity-Ref-ID": crypto.randomUUID(),
    },
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return { id: result.data?.id ?? "sent", mocked: false };
}
