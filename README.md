# BillEasy

BillEasy is a free billing workspace for small businesses. Owners can manage templates, products and customers, create bills, record paid status and print paid bills. BillEasy does not process payments.

## Run locally

1. Add a MySQL connection string as DATABASE_URL in .env. If your environment supplies separate credentials, set DATABASE_USER and DATABASE_PASSWORD too.
2. Add a private AUTH_SECRET in .env (for example, generate one with openssl rand -base64 32).
3. Install packages with npm install.
4. Apply the checked-in development migrations with `npx prisma migrate dev --config prisma7.config.ts`.
5. Start Next.js with npm run dev.

## Folder guide

- app/: App Router route files and shared layouts.
- app/(public)/: landing, account, shop-guide and legal draft pages. Parentheses make a route group and do not appear in the URL.
- app/(app)/: signed-in /dashboard, /templates, /products, /customers, /bills, and /bills/new pages. The templates page can create, edit, and delete a user’s templates.
- app/api/auth/[...nextauth]/: Auth.js Route Handler for sign-in, session, and sign-out requests.
- components/: reusable interface pieces, including the client session display.
- lib/actions/: Server Actions for signup, login, template, and product forms.
- lib/validators/: server-side Zod schemas.
- lib/db.ts: the one Prisma Client instance used by the app.
- prisma/: the MySQL schema and migration history.
- docs/LEARNING.md: the Next.js concepts used in this phase.
- auth.ts and proxy.ts: Auth.js setup and Next.js 16 request protection.

See docs/LEARNING.md for plain-language notes on how the App Router pieces fit together.

See [the deployment guide](docs/DEPLOYMENT.md) for Vercel, hosted MySQL, environment settings and launch checks. No production deployment has been made.
