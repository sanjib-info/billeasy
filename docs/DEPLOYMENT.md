# Deploying BillEasy to Vercel

This is a guide for a future deployment. No production deployment has been made.

## Prepare the database

Use a hosted MySQL service reachable from Vercel. A database on your laptop is not reachable from Vercel’s server functions, and a laptop can go offline. Choose a provider with encrypted connections, backups, and a restore process. Place the database near the application region and use a dedicated, least-privilege application account. Keep a separate database for previews and development.

Create the empty production database with the provider. Use a migration account with the privileges required to apply schema changes. Back up an existing database before applying migrations. From a trusted environment with the production connection configured, run

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

This applies the committed migrations. Never run `migrate dev` or `migrate reset` against production. The runtime uses the MariaDB adapter with certificate verification when `DATABASE_SSL=true`. If your provider uses a private CA, supply the PEM certificate in `DATABASE_SSL_CA`, using literal `\n` between lines. The Prisma migration CLI uses its own connection settings. For a provider requiring a CA file, configure the provider’s Prisma MySQL URL with `sslcert` pointing to the CA file and `sslaccept=strict` in the trusted migration environment. Test both connections with the provider before launch. Do not disable certificate verification.

## Configure the Vercel project

1. Push the project to a repository you control. Check that `.env` and credentials are excluded. Import the repository into Vercel and choose the Next.js framework preset.
2. Select a Node.js version supported by Prisma 7 and Vercel. Node 22.12 or later in the 22.x line is one supported choice. Keep the install command `npm install` or use `npm ci` with the committed lockfile. The build command is `npm run build`, which generates the Prisma client before building Next.js.
3. In Project Settings → Environment Variables, set the values for the intended environment. Use a unique `AUTH_SECRET` generated with `openssl rand -base64 32`. Set `DATABASE_URL` to the hosted MySQL connection string and `DATABASE_SSL=true`. Set `DATABASE_USER` and `DATABASE_PASSWORD` only if you need to override the URL credentials. Set `DATABASE_SSL_CA` only when your provider requires a private CA.
4. Set `SITE_URL` to the exact public HTTPS origin, such as `https://billeasy.example`, with no path. It is used at build time for canonical links and the sitemap. Replace the example with your own domain and rebuild if it changes. If omitted, the app uses Vercel’s production hostname when available, then localhost.
5. Run the production migration in the trusted environment described above. Trigger the deployment after the schema is ready. Set up the custom domain in Vercel and verify HTTPS and the canonical URL. Preview deployments use separate credentials and are marked noindex.

Vercel supplies its host information to Auth.js. For a local production-mode test, use `AUTH_TRUST_HOST=true npm run start` only when you control the host or trusted reverse proxy. On another hosting platform, configure trusted host and origin settings according to that platform’s Auth.js guidance.

## Environment variables

Variables without the `NEXT_PUBLIC_` prefix stay on the server unless code explicitly exposes them. Keep database credentials, CA configuration and `AUTH_SECRET` server-only. Next.js can inline `NEXT_PUBLIC_` values into browser JavaScript at build time. Never put a secret in one. BillEasy does not need a public secret.

## Before opening the site

- Complete legal review of the placeholder privacy and terms pages.
- Resolve the privacy requirement for deleting a customer and their bills. The current customer delete removes the customer record and retains saved bill snapshots. Changing that behavior needs the owner’s approval and a careful deletion and audit plan.
- Verify account creation, sign-in, shop isolation, bill creation, manual paid status, print preview and a real test print against a separate test database. Confirm backup and restore procedures.
- Review the generated `/sitemap.xml`, `/robots.txt`, canonical links and social image on the real domain. Re-run mobile Lighthouse against the deployed site.
- Review database connection limits for the expected number of concurrent server instances. The app currently uses a pool of up to five connections per instance.

## Official references

- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Prisma production migrations](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)
- [Prisma MySQL connector](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/mysql)
- [Auth.js deployment](https://authjs.dev/getting-started/deployment)
