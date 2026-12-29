# Architecture

One Next.js application, one PostgreSQL database, one future Vercel deployment.

Public pages live under the storefront route group. Admin pages live under `/admin`. Webhooks, cron, uploads, and short-link redirects use route handlers.

Business logic lives in `src/lib`. Database access uses Drizzle. Money is stored in cents. Order items snapshot product name, price, and maker at purchase time.

Local development uses:

- PostgreSQL on localhost
- `.local-mail/` instead of Resend
- `public/uploads/` instead of Vercel Blob
- PRELAUNCH mode with checkout disabled until settings and Stripe are ready
