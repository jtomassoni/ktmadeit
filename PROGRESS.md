# Progress

## Current phase

Phase 8 — Production readiness, local only

## Completed

- Phase 0: local git repo initialized and initial commit pushed to GitHub
- Next.js app scaffolded with TypeScript, Tailwind, and shadcn/ui
- Local Postgres schema created
- Storefront, cart, checkout path, admin product/inventory/settings, blog review, markets, short links, SEO basics
- Photography prompt library and audit scripts
- Starter articles and 50 editorial briefs

## Outstanding

- Real credentials for Neon, Stripe, Resend, OpenAI, and Vercel Blob
- Authentic product photography
- Confirmed business facts: ingredients, allergens, ZIP codes, fees, tax, policies
- Katie's admin email
- Production deploy, which is intentionally not done

## Technical decisions

- Local Postgres and local mail/uploads stand in for missing vendors
- Checkout stays in PRELAUNCH until business settings are complete
- Prompt library is included so temporary images can be generated now
- Later photos can be dropped into `incoming-photos/`

## Known issues

- Stripe, Resend, and OpenAI are not configured locally
- Sample products and markets are development-only
- Article import is available, but launch articles remain pending review

## Missing credentials

- DATABASE_URL for Neon
- STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET
- RESEND_API_KEY
- OPENAI_API_KEY
- BLOB_READ_WRITE_TOKEN

## Test status

- `pnpm test`: 6 unit tests passed
- `pnpm test:e2e`: 2 storefront tests passed
- `pnpm typecheck`: passed
- `pnpm lint`: passed
- `pnpm build`: passed
- Local magic-link sign-in, admin overview, products, and inventory verified
