# Katie Did

Who made that? Katie Did.

This is the ecommerce site for a small Denver shop selling homemade cookies and handmade wooden goods.

## What pnpm is

`pnpm` is the tool that installs the project's libraries and runs named commands. You do not need to memorize it. Use the commands below.

## Local setup

1. Install Node.js 20.9 or newer.
2. Install pnpm if needed: `npm install -g pnpm`
3. Copy `.env.example` to `.env.local` and fill in local values.
4. Create the local database if it does not exist: `createdb ktmadeit`
5. Install libraries: `pnpm install`
6. Create tables: `pnpm db:push`
7. Load development sample data: `pnpm db:seed`
8. Start the site: `pnpm dev`
9. Open [http://localhost:3000](http://localhost:3000)

Admin sign-in is at [http://localhost:3000/admin/login](http://localhost:3000/admin/login). Locally, the magic link is written to the terminal and to `.local-mail/`.

## Everyday commands

| Command | What it does |
| --- | --- |
| `pnpm install` | Download the libraries the site needs |
| `pnpm dev` | Start the local website |
| `pnpm build` | Build the production version |
| `pnpm start` | Run the built site |
| `pnpm lint` | Check code style |
| `pnpm typecheck` | Check TypeScript |
| `pnpm db:push` | Create or update local database tables |
| `pnpm db:seed` | Load development sample products and articles |
| `pnpm db:reset` | Wipe the local development database |
| `pnpm db:studio` | Open a database browser |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Run browser tests |
| `pnpm images:prompts` | Rebuild the photography prompt docs |
| `pnpm images:audit` | Report which photos are still missing |
| `pnpm images:place` | Move files from `incoming-photos/` into the site |
| `pnpm content:import` | Import the starter articles without overwriting edits |
| `pnpm content:validate` | Check article files |
| `pnpm content:audit` | Count editorial briefs |

## Photography

Until authentic photos exist, the site uses branded fallbacks. You can generate temporary images from `docs/IMAGE_PROMPTS.md`, or later drop real photos into `incoming-photos/`.

## Credentials still needed for production

See `docs/BUSINESS_SETUP.md`. Do not deploy, enable live payments, or send real customer email until those items are ready.
