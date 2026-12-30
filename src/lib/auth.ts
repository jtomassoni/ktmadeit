import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { magicLink } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env, getAdminEmails, isAdminEmail } from "@/lib/env";
import { sendEmail } from "@/lib/mail/send";

const sessionDays = env.ADMIN_SESSION_DURATION_DAYS;
const magicLinkMinutes = env.MAGIC_LINK_EXPIRY_MINUTES;

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * sessionDays,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  plugins: [
    magicLink({
      expiresIn: magicLinkMinutes * 60,
      disableSignUp: true,
      storeToken: "hashed",
      sendMagicLink: async ({ email, url }) => {
        if (!isAdminEmail(email)) {
          return;
        }
        await ensureAdminUsers();
        await sendEmail({
          to: email,
          subject: "Your Katie Did sign-in link",
          text: `Use this link to sign in. It expires in ${magicLinkMinutes} minutes.\n\n${url}`,
          html: `<p>Use this link to sign in to Katie Did. It expires in ${magicLinkMinutes} minutes.</p><p><a href="${url}">Continue to the dashboard</a></p>`,
        });
      },
    }),
    nextCookies(),
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!isAdminEmail(user.email)) {
            return false;
          }
          return { data: user };
        },
      },
    },
  },
  trustedOrigins: [env.BETTER_AUTH_URL, env.NEXT_PUBLIC_SITE_URL],
});

export async function ensureAdminUsers() {
  const emails = getAdminEmails();
  for (const email of emails) {
    const existing = await db.query.user.findFirst({
      where: (fields, { eq }) => eq(fields.email, email),
    });
    if (!existing) {
      await db
        .insert(schema.user)
        .values({
          id: crypto.randomUUID(),
          name: email.split("@")[0] || "Admin",
          email,
          emailVerified: true,
        })
        .onConflictDoNothing();
    }
  }
}
