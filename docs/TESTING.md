# Testing

## Unit tests

```bash
pnpm test
```

These cover money formatting, checkout rules, inventory math, short-link aliases, and image prompt generation.

## Browser tests

```bash
pnpm test:e2e
```

Start the local site first if the Playwright config does not start it automatically.

## What is mocked

Stripe, Resend, and OpenAI are not called in automated tests unless test keys are explicitly provided. Local development uses substitutes.
