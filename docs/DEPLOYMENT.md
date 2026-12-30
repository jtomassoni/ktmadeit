# Deployment

Do not deploy until James authorizes it.

## Services

- Vercel for the Next.js app
- Neon for PostgreSQL
- Stripe for Checkout and webhooks
- Resend for email
- Vercel Blob for photos
- Vercel Cron for `/api/cron`

## Production checklist

1. Create the Neon database and set `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
2. Set Better Auth secrets and admin emails.
3. Add Stripe test keys first, then live keys only after a successful test order.
4. Verify the Resend sending domain.
5. Add Blob storage.
6. Set `CRON_SECRET`. The production cron job calls `/api/cron` once a day.
7. Point `ktmadeit.com` at Vercel only after the shop is ready.
8. Keep the shop in PRELAUNCH until products, policies, and delivery ZIPs are confirmed.
