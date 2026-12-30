# Katie Did agent notes

## Purpose

Katie Did is a small Denver ecommerce site for cookies and handmade wooden goods. Katie manages the shop from her phone. James maintains the application.

## Stack

- Next.js App Router, React, TypeScript, Tailwind, shadcn/ui, pnpm
- PostgreSQL with Drizzle. Local Postgres in development, Neon in production
- Better Auth magic links
- Stripe-hosted Checkout
- Resend and React Email
- Vercel, Vercel Blob, Vercel Cron

## Do not introduce

Shopify, Payload, Medusa, Sanity, Contentful, WordPress, Supabase, Firebase, Redis, extra auth vendors, paid analytics, SMS, or a separate backend.

## Business rules

- Money is stored in integer cents
- Never trust client prices
- Cookies are local delivery or pickup at a confirmed craft fair; they are not shipped nationwide
- Wooden goods can ship in the US
- Do not invent ingredients, allergens, wood species, reviews, addresses, or event attendance
- Checkout stays disabled in PRELAUNCH and VACATION
- Admin access is limited to `ADMIN_EMAILS`
- Development data must not be published as real production claims

## Design

Warm cream, forest green, dusty terracotta, muted sage, espresso. Headings in Fraunces, body in DM Sans. No generic SaaS styling, fake urgency, or decorative emoji.

## Testing

Use Vitest for business logic and Playwright for critical flows. Mock external APIs. Do not spend OpenAI or Stripe money in automated tests.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
