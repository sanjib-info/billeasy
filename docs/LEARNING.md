# BillEasy learning notes

This page records the Next.js ideas used in the setup, template, product, customer, billing, status, printing, history, and dashboard phases. The App Router is based on files: a page.tsx makes a URL available, and layouts wrap pages underneath them. The folder names in parentheses are organizational route groups, so (public)/login/page.tsx still serves /login.

## Folder structure

- app/ contains route pages and Next.js special files.
- app/(public)/ groups the landing, login, and signup pages without adding public to their URLs.
- app/(app)/ groups the signed-in dashboard, templates, products, customers, and bills pages without adding app to their URLs.
- components/ holds reusable UI parts used by multiple routes.
- lib/actions/ contains server-only form actions; lib/validators/ contains Zod input rules; lib/db.ts is the shared database connection.
- app/api/ contains an HTTP Route Handler used by Auth.js.
- prisma/ stores the database schema and migration history; prisma7.config.ts gives Prisma its DATABASE_URL.
- proxy.ts applies an early sign-in redirect to the protected URL patterns.
- docs/ contains this learning guide.

## Concepts used

| Concept | File | What it does | Why it was used here | What would break without it |
| --- | --- | --- | --- | --- |
| App Router pages and route groups | app/(public)/page.tsx, app/(public)/login/page.tsx, app/(public)/signup/page.tsx, app/(app)/*/page.tsx | Each page.tsx is a URL. Parenthesized folders organize related routes but do not become URL parts. | It keeps public and signed-in screens tidy while preserving simple URLs such as /login. | Pages would need another routing system or the URLs would include unwanted grouping names. |
| Root layout | app/layout.tsx | Wraps every page with the document shell, metadata, shared navigation, and session provider. | A single navbar and footer should stay consistent as routes change. | Each page would need to repeat the document shell and navigation. |
| Link navigation | app/layout.tsx, app/(public)/*, app/(app)/*, app/not-found.tsx | Moves between internal pages using Next.js navigation. | It lets Next.js reuse loaded route content and avoid a full browser reload for normal internal links. | Links would behave like plain document loads and lose Next.js navigation optimizations. |
| Server Components | app/(app)/dashboard/page.tsx, app/(app)/layout.tsx, app/(app)/bills/new/page.tsx, app/(app)/customers/page.tsx | Runs page code on the server, including reading the authenticated session and loading that shop's templates, products, and customers. | Database and session work can stay on the server, and the page sends less JavaScript to the browser. | Session checks and private database reads would need to move to the browser. |
| Client Components | components/auth-session-provider.tsx, components/session-status.tsx, components/product-form.tsx, components/customer-form.tsx, components/bill-composer.tsx, app/error.tsx | The use client directive enables React hooks and browser APIs. BillComposer keeps the active bill responsive and uses localStorage; product and customer forms use useActionState. | Product search, quantity edits, browser storage, and save feedback need browser state. | The bill editor could not update totals as a user types or preserve a draft in the browser. |
| Server Actions | lib/actions/auth.ts, lib/actions/templates.ts, lib/actions/products.ts, lib/actions/customers.ts, lib/actions/bills.ts | Receives signup, login, template, product, customer, and bill form submissions on the server, validates them with Zod, and writes through Prisma. | Prices, ownership checks, and saved bill snapshots should be verified on the server. | A browser could submit changed prices or another user's record IDs without a trusted server check. |
| Revalidating changed pages | lib/actions/templates.ts, lib/actions/products.ts, lib/actions/customers.ts, lib/actions/bills.ts | revalidatePath tells Next.js to refresh pages affected by a database change. Saving a bill refreshes customers too, because bill counts and last-bill dates change. | These pages read their data in Server Components, so they need fresh database results after a Server Action. | A customer could see a stale bill count or bill page after saving. |
| useActionState pending and errors | components/product-form.tsx, components/customer-form.tsx, components/bill-composer.tsx | React's useActionState connects a form to a Server Action and returns its current state plus an isPending flag. The bill button is disabled while the transaction runs and the form shows returned errors. | It gives the form one simple place for submission feedback and server validation messages. | Users would not know whether a bill is being saved or why a rejected submission failed. |
| Browser storage and client state | components/bill-composer.tsx | The Client Component caches this shop's product list and saves the current bill draft in localStorage. | A short connection drop does not remove the product search data, and a refresh does not discard the bill in progress. | The product list would disappear during a network drop and a refreshed tab would lose entered items. Bill saving itself still needs a connection. |
| Client router navigation | components/bill-composer.tsx | useRouter.replace removes the one-time success query after the saved bill number is shown. | It cleans the URL without causing a full browser reload or losing the visible success message. | Reloading the success URL could replay the one-time draft-clearing behavior. |
| Dynamic route segment | app/(app)/bills/[id]/page.tsx | The folder in square brackets captures the bill ID from the URL. The page awaits params and looks up that ID with the signed-in user's ID. | One page can show any owned bill and return a 404 for a missing or inaccessible bill. | Each bill would need its own page file or a separate routing system. |
| Status form and Server Action | components/bill-status-form.tsx, lib/actions/bill-status.ts | useActionState submits the selected mode or confirmation to a server action and shows pending or result messages. The action checks the session and current bill status. | A real server check protects the status change even if someone submits a request directly. | The form would lack feedback and the status change would have no trusted authorization check. |
| Revalidating bill status | lib/actions/bill-status.ts | After the transaction, revalidatePath refreshes the bill detail and bill list. | Both screens show the status that just changed. | A previously visited screen could show the old status. |
| Request search parameters | app/(app)/bills/[id]/page.tsx | The page awaits searchParams and opens the print preview when print=1. It checks ownership and paid status on the server first. | The same bill URL can show details or a print preview while keeping private data on the server. | A browser-only check could be bypassed by opening the preview URL directly. |
| Client browser API | components/print-button.tsx | The use client directive lets the button call window.print() in the browser. | Only the button needs browser access. The bill and its authorization stay in a Server Component. | The server has no window object and cannot open the print dialog. |
| Search form navigation | app/(app)/bills/page.tsx | next/form sends the search and status to the URL as search parameters. The server reads them and fetches one page of bills. | The URL can be bookmarked, and Next.js can navigate without reloading the whole document. | A plain form would reload the document, or a browser-only filter would need every bill. |
| Download and share Route Handlers | app/api/bills/[id]/download/route.ts, app/api/bills/[id]/share/route.ts | The GET handlers check the session and read an owned, paid bill. One returns a text file and the other redirects to a WhatsApp draft. | A file needs HTTP response headers, and sharing needs a fresh paid-status check when the link opens. | An unprotected endpoint could expose bills or share an unpaid bill from an older page. |
| Streaming with Suspense | app/(app)/dashboard/page.tsx, components/app/dashboard-skeleton.tsx | The dashboard header renders while the server waits for the figures. Suspense shows the skeleton until the figures are ready. | The header can arrive before the database queries finish. | The whole page could wait for the slowest query before showing the header. |
| Route loading UI | app/(app)/dashboard/loading.tsx | Next.js uses this skeleton while the dashboard route loads during navigation. | The route has a consistent loading state even before its page is ready. | Navigation could appear to do nothing while the route loads. |
| Client pathname | components/session-status.tsx, app/layout.tsx | usePathname notices navigation away from login or signup and refreshes the Auth.js client session. A Suspense boundary wraps the menu for dynamic routes. | The shared layout stays mounted during navigation, so its session menu needs to refresh after a server sign-in. | The menu could keep showing Sign in until the browser reloads. |
| Route Handler | app/api/auth/[...nextauth]/route.ts | Exposes Auth.js HTTP endpoints for credentials, sessions, and sign-out. | Auth.js needs an API endpoint for session requests made by the client session hook. | Client session updates and Auth.js request handling would have no route. |
| Proxy | proxy.ts | Runs before matching pages and redirects requests without an Auth.js session to /login. | It can stop an unauthenticated request before the protected page is rendered. | Anonymous visits would reach the protected route before being redirected. |
| Server-side route guard | app/(app)/layout.tsx | Reads the session again on the server and redirects if no user is present. | Proxy is an early redirect aid; the protected route still needs a session check where its content renders. | A request that bypassed the early redirect could render signed-in pages. |
| Suspense for request-time data | app/(app)/layout.tsx, app/(public)/login/page.tsx, app/(public)/signup/page.tsx | Shows a small fallback while the server waits for a session cookie or URL search parameters. | Cache Components needs a boundary around data that is only known during a real request, so public and protected pages can keep a useful static shell. | Build-time prerendering fails because the page would wait for request-only data without a fallback. |
| Build configuration | next.config.ts, package.json | Selects Webpack for production builds and uses Next.js's TypeScript API instead of its child-process CLI. | The execution environment blocks the child processes used by Turbopack's CSS worker and the TypeScript CLI, while the Webpack build path succeeds. | The requested npm run build command would fail before it could finish checking the app. |
| Not-found page | app/not-found.tsx | Shows a helpful 404 screen for unknown URLs. | A branded page is clearer than the generic framework response. | Unknown addresses would show a less helpful default screen. |
| Error boundary | app/error.tsx | Catches errors in the route segment below the root layout and lets the user retry. | A retry action needs a Client Component, which is what this special file provides. | An unexpected rendering error would leave users without a recovery button. |

## Checklist

- [x] App Router and file-based pages
- [x] Route groups
- [x] Root and nested layouts
- [x] next/link
- [x] Server Components
- [x] Client Components and use client
- [x] useActionState pending state and server errors
- [x] Server Actions
- [x] revalidatePath after changes
- [x] Suspense boundaries for request-time data
- [x] Route Handlers
- [x] Proxy and route protection
- [x] Build configuration
- [x] Per-user uniqueness for customer phone numbers
- [x] Client state and browser storage for the bill draft
- [x] Prisma transaction and atomic bill numbering
- [x] Decimal bill totals and saved product snapshots
- [x] Dynamic route segments and awaited params
- [x] Status forms with server checks and audit transactions
- [x] Paid-only print preview and browser print button
- [x] Bill history search and pagination with next/form
- [x] Paid-only WhatsApp draft and download Route Handler
- [x] Dashboard streaming and route loading skeleton
- [x] Database sums, counts, and grouped dashboard figures
- [x] Client pathname and session refresh after sign-in
- [x] not-found.tsx
- [x] error.tsx

## Versions used

- Next.js 16.5.3 with the App Router and the Next.js 16 proxy.ts convention.
- Prisma CLI, Prisma Client, and MySQL adapter 7.10.1.
- Auth.js / next-auth 5.0.0-beta.32 (Auth.js currently documents the Next.js integration as the beta package).
- Zod 4.6.7.

## Signup transaction

A database transaction groups several database operations into one all-or-nothing change. Signup creates a user and that user’s default template in the same transaction in lib/actions/auth.ts. If either insert fails, MySQL rolls back both; the database does not keep an account without its starter template. Prisma calls this an interactive transaction because the second insert uses the ID returned by the first.

## Why template data stays separate from bills

A template is reusable shop setup: the shop name, address, optional phone and GSTIN, footer text, and print layout. A bill is a record of what was issued at one point in time. In the bills phase, bill creation will copy the relevant template details onto the bill. Later template edits can then change future bills without rewriting an older bill. GSTIN is stored as text only; this app does not calculate GST.

Template list, edit, and delete queries include the signed-in user’s ID in their database filter. That means guessing another template’s ID does not grant access to it.

## Product numbers and ownership

Product unit prices use Prisma Decimal with MySQL Decimal(10,2), not JavaScript floating-point values. Tax rate is saved as a percentage in Decimal(5,2), and default quantity uses Decimal(10,3). The product form validates the decimal text before the server action creates Prisma Decimal values. Tax rates are stored only; no tax is calculated. Product list, edit, and delete queries all include the signed-in user’s ID.

## Customer records and per-user uniqueness

The Customer model is linked to User by userId. Its `@@unique([userId, phone])` constraint means one shop cannot save the same normalized phone number twice, while another shop can save that number for its own customer. The database enforces this even if two saves happen at nearly the same time. Phone formatting is normalized to digits (keeping a leading plus sign), so spaces and hyphens do not create duplicate-looking records. The database stores phone numbers for the app to use, but the app never logs them.

The customer page and every create, edit, and delete query use the authenticated user ID. A customer ID alone is never enough to read or change a record. Bill counts and last-bill dates are grouped from bills filtered by that same user ID.

## Bill creation, snapshots, and numbering

The Server Component at app/(app)/bills/new/page.tsx loads this user's templates, products, and customers. The Client Component at components/bill-composer.tsx handles quick search, quantity changes, a customer choice, the total preview, product caching, and the saved draft. The Server Action at lib/actions/bills.ts rechecks the session, template, product IDs, customer ID, and all submitted values. It reads prices and tax rates from MySQL instead of trusting values submitted by the browser.

Bill and BillLine store a snapshot. Each line keeps the product name, unit price, tax rate, quantity, and pre-tax line total from the time the bill was created. Bill stores the shop name and address copied from its selected template, plus the copied customer name and phone. Later edits to a product, template, or customer do not rewrite an existing bill. Deleting a linked customer clears only the optional customer link; the copied customer details remain. A template with a saved bill cannot be deleted because its template link is required.

Bill numbers use a `billSequence` counter on User. Inside one interactive transaction, the server validates the user's records, increases that user's counter, and creates the bill and all its lines. Updating the counter takes a database write lock for that user, so concurrent saves get different values. If the bill insert fails, the transaction rolls the counter increment back too. The database also enforces `@@unique([userId, number])` as a final guard. Prisma documents interactive transactions for read/modify/write work and guarantees all operations succeed or fail together. [Prisma transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)

Prices and quantities use Prisma Decimal in the Server Action. Each pre-tax line total is unit price multiplied by quantity and rounded to two decimal places. The bill subtotal adds those line totals; the bill tax adds each line's saved percentage; discount is subtracted; and the saved total must be greater than zero. The summary is a browser preview, while the Server Action recalculates the authoritative amounts. No GSTIN-specific fields or HSN/SAC data are used.

`localStorage` is browser storage that survives refreshes for the same browser profile. BillComposer uses a user-specific key for the in-progress line items, customer selection, template, and discount, and a separate key for product search data. The browser can still search its cached products during a short network drop, but the bill is only committed by the server action after the connection returns. This does not add offline bill creation or syncing.

## Manual bill status and audit history

The bill page at app/(app)/bills/[id]/page.tsx reads the ID from the awaited route params. It checks the signed-in user and queries only that user's bill. Its Suspense boundary lets the route show a loading message while request data is being read. The page displays the saved bill and its status activity.

The status form asks for a payment mode when marking a bill paid. Unmarking requires a confirmation checkbox, and the server validates that confirmation too. Payment mode is a label only. BillEasy does not handle money or store card or UPI details. The page displays times in India Standard Time.

The action updates the bill only if it belongs to the user and still has the expected status. It writes the audit entry in the same transaction. Two simultaneous submissions for the same change cannot both update the bill. If the audit insert fails, the status update rolls back. Each entry records the user, bill, action, previous status, new status, and time. Unmarking clears the bill's current paid time and mode. The audit entry keeps the status change history.

During development, lib/db.ts reuses the Prisma connection pool across Next.js module reloads. When Prisma generates a new client after a schema change, the module replaces the old pool so the server can use the new fields. Restart the development server if a schema change is still not picked up.

## Printing a paid bill

Open a bill and choose Open print view after marking it paid. The server checks the bill's owner and status when loading the preview. Opening the print URL for an unpaid bill returns to its details. The preview uses the bill's saved shop details, footer, and layout. New bills copy these from the selected template. The migration copied the current template settings into the new columns for older bills, whose earlier print settings were not recorded.

The print preview is a Server Component. Its small Print button is a Client Component because `window.print()` opens the browser's print dialog. The browser and printer driver control the actual printer, paper, scaling, and margins. No printer connection or PDF library is added.

In app/globals.css, `@media print` hides navigation and controls when printing. Named `@page` rules request paper dimensions and margins for 58mm, 80mm, and A4. Thermal pages request 200mm lengths and can continue onto another page. Select the matching roll in the printer driver, turn off browser headers and footers, and check scale and margins in the preview. Some drivers override CSS paper sizes. Invoice number and paid status occupy the same header position in each layout. GSTIN is printed as stored text only.

[Next.js Client Components](https://nextjs.org/docs/app/api-reference/directives/use-client) · [Next.js page parameters](https://nextjs.org/docs/app/api-reference/file-conventions/page) · [CSS @page](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@page)

## Bill history, sharing, and downloads

The history page validates the URL filters with Zod. It counts matching bills and asks Prisma for ten at a time using `skip` and `take`. The query always includes the signed-in user's ID. The search matches bill numbers and saved customer names. Page links keep the filters in the URL.

The paid bill page links to a share handler. When opened, the handler checks the current paid status and redirects to a `wa.me` link with an encoded draft. WhatsApp asks the owner to choose a contact and review the message. Customer names and phone numbers are excluded from the draft. Long bills share a summary and direct the owner to download the full bill. Opening the link shares the draft text with WhatsApp. BillEasy does not send messages automatically. [WhatsApp click-to-chat guidance](https://faq.whatsapp.com/5913398998672934/)

The download handler checks the session and queries for the bill using its ID, the owner's ID, and paid status. It returns a plain-text attachment with private, no-store caching headers. An unpaid or inaccessible bill returns 404. An unauthenticated request returns 401. The same check runs even if someone enters the download URL directly.

[Next.js Form](https://nextjs.org/docs/app/api-reference/components/form) · [Next.js Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route) · [Prisma pagination](https://www.prisma.io/docs/orm/v7/prisma-client/queries/pagination)

## Dashboard figures

The header in app/(app)/dashboard/page.tsx can render immediately. Its Suspense boundary shows DashboardSkeleton while the authenticated Server Component reads the figures. The dashboard's loading.tsx supplies a route-level fallback during navigation. The figures are read for the current user on each request.

The period queries group bills by status and sum their totals. Sales show bills currently marked paid, using the bill's creation date. Bill counts include both statuses. Today and this month use India Standard Time boundaries. A status change can therefore change a past period's recorded sales. A paid label is the owner's record and does not confirm receipt of money.

New customers count saved records created in the previous 30 days. Repeat and potential customers are grouped by their linked bill count across all time. Walk-in bills and bills whose customer was deleted have no customer link and are excluded from these counts. Top products group saved product names on bills created this month and sum their quantities across both statuses. Identical saved names are grouped together.

Prisma asks MySQL for counts, sums, and groups. The dashboard receives summary rows rather than loading every bill or line. The customer grouping returns one summary per linked customer, and the top-products query returns at most five groups. A new shop sees one next step to add a product or create a bill.

[Next.js loading UI](https://nextjs.org/docs/app/api-reference/file-conventions/loading) · [Next.js fetching and streaming](https://nextjs.org/docs/app/getting-started/fetching-data) · [Prisma aggregation](https://www.prisma.io/docs/orm/v7/prisma-client/queries/aggregation-grouping-summarizing)

## Landing visual direction checkpoint

Phase 10 proposes Fraunces for display headings and DM Sans for body text. Fraunces gives the headline the warmth of a shop sign. DM Sans keeps short instructions and prices easy to scan. Next.js `next/font` can self-host these fonts when the landing page is built. No fonts or landing markup have been added at this checkpoint.

The proposed hero pairs left-aligned copy with an 80mm sample receipt on the right. Deep green is for the main action and key text, warm off-white is the surface, and saffron is reserved for a small receipt highlight. On a phone, the copy and actions appear first and the receipt follows. The receipt lines reveal once in order. With reduced motion, the complete receipt appears immediately. The content remains present in the HTML.

The proposed demo link opens the sample receipt section, where visitors can compare the three paper sizes using sample data. The proposed first-visit splash lasts about 0.8 seconds once per session and is skipped for reduced motion. Implementation waits for approval.

[Next.js font optimization](https://nextjs.org/docs/app/getting-started/fonts) · [Reduced-motion preference](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

## Phase 11 · The public landing page

- [x] Self-hosted fonts with `next/font/local`
- [x] Page metadata and structured data
- [x] Client islands for browser-only interactions
- [x] Reduced motion and progressive enhancement
- [x] Route loading UI and dynamic route placeholders

### Fonts and design tokens

In app/layout.tsx, `next/font/local` loads the Fraunces display face and DM Sans body face from app/fonts. The font files and their licenses are included in the project. Next.js produces self-hosted font styles and exposes the fonts as CSS variables. The root layout applies those variables to every page. This keeps the type consistent and avoids a browser request to a third-party font service. Without the layout classes, the CSS falls back to its fallback fonts.

In app/globals.css, design tokens are named CSS variables for colors, spacing, type, borders and motion. The landing styles use them across screen sizes and in dark mode. Changing a token updates the elements that use it. Media queries switch the layout from stacked to side-by-side as space permits.

### Server and Client Components on the landing page

The page at app/(public)/page.tsx is a Server Component by default. Next.js renders the headings, links, sample receipt and FAQ into HTML. Visitors can read them without JavaScript. The small components in components/landing use `"use client"` where they need browser features. ReceiptDemo uses React state to switch the paper size, ReceiptMotion starts the one-time print animation, and LandingSplash uses sessionStorage to remember the first visit in that browser session. The splash has an 800ms limit and does not intercept clicks. Reduced-motion preferences skip the splash and animation. Without JavaScript, the sample stays visible in its initial layout.

### Metadata, links and loading

The page exports a Next.js `metadata` object for its title, description and Open Graph sharing information. Its JSON-LD script describes the free SoftwareApplication to search engines. The root layout uses `next/link` for internal navigation. The native details and summary elements work without JavaScript.

The public route group's loading.tsx gives Next.js a fallback while a page in that group is loading. Without it, navigation has no route-level loading message. The shop guide route uses awaited params to read the URL and generateStaticParams to list the four known shop types. Unknown slugs return the not-found page. Shop guides and the privacy and terms pages are clearly marked placeholders for the later public-pages phase. Their full content and legal review remain outstanding.

[Next.js fonts](https://nextjs.org/docs/app/getting-started/fonts) · [Metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) · [JSON-LD](https://nextjs.org/docs/app/guides/json-ld) · [Loading UI](https://nextjs.org/docs/app/api-reference/file-conventions/loading) · [Static parameters](https://nextjs.org/docs/app/api-reference/functions/generate-static-params)

## Phase 12 · Workspace shell and onboarding

- [x] Shared app layout and responsive navigation
- [x] Current route with `usePathname`
- [x] Suspense and route-level loading UI
- [x] Server-rendered onboarding and saved completion
- [x] Native confirmation dialogs and server confirmation checks
- [x] Revalidating the dashboard after relevant changes

### Shared layout and navigation

The layout in app/(app)/layout.tsx wraps signed-in pages in one workspace. Next.js keeps a shared layout in place while the owner navigates between its pages. The layout checks the session before showing the workspace. Without it, each page would need to repeat the navigation and shell.

components/app/workspace-navigation.tsx uses `usePathname` in a Client Component to highlight the current destination. The browser can update this highlight as navigation happens. A Server Component does not read the current pathname in a shared layout. The same links appear in the desktop sidebar and mobile bottom bar. CSS in app/globals.css changes their position at the desktop breakpoint.

With Cache Components enabled, a pathname can be unknown while a dynamic route is being prerendered. The layout wraps navigation in Suspense and provides the same links as a fallback. Without that boundary, a dynamic route can fail to prerender. app/(app)/loading.tsx supplies a loading message for the route group. The dashboard has its own loading UI and separate Suspense boundaries for its checklist and figures, so the header can appear first.

### Checklist and printing

components/app/onboarding-checklist.tsx reads progress through lib/onboarding.ts on the server. It counts products, bills and paid-status audit entries for the signed-in user. Counts keep the query small. A saved bill also shows that a product was added, even if it was later removed.

The migration named add_onboarding_completion adds a nullable completion time to User. When the owner requests a print dialog for a paid bill, lib/actions/print.ts checks ownership and paid status, then saves completion. The checklist stays hidden on later visits and on other devices. A browser cannot verify whether a printer produced paper or whether the dialog was cancelled. The checklist therefore counts the print request. Use a test bill if you want to try the printer.

The print button in components/print-button.tsx is a Client Component because it calls `window.print()`. It asks the Server Action to verify the paid bill first. Product changes, bill creation, status changes and the print request call `revalidatePath("/dashboard")` when needed. This tells Next.js to refresh the affected dashboard data as the owner navigates back.

### Empty states and deletion

components/app/empty-state.tsx gives each empty list a short explanation and one next action. components/app/confirm-delete.tsx opens a native browser dialog before submitting a delete Server Action. Cancel closes the dialog. The server also checks the confirmation value and the signed-in user's ID before deleting. This keeps a stray submission from deleting a record. Saved bill snapshots retain their existing behavior when a customer or product is removed.

[Next.js layouts](https://nextjs.org/docs/app/getting-started/layouts-and-pages) · [usePathname](https://nextjs.org/docs/app/api-reference/functions/use-pathname) · [Loading UI](https://nextjs.org/docs/app/api-reference/file-conventions/loading) · [Revalidation](https://nextjs.org/docs/app/api-reference/functions/revalidatePath) · [Prisma migrations](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)

## Phase 13 · Public pages and search metadata

The shop guide at app/(public)/for/[shop-type]/page.tsx reads the awaited URL segment. Its `generateStaticParams` lists the four supported guides, and `generateMetadata` supplies each guide’s title, description, canonical URL and sharing information. Unknown shop types return the not-found page. The guide text lives in lib/shop-guides.ts so the page and sitemap use the same list.

A canonical URL tells search engines which address to use for a page. The root layout sets `metadataBase` from lib/site-url.ts so relative metadata URLs become full URLs. Set SITE_URL to the real HTTPS origin before a production build. The fallback uses the Vercel production hostname when available, then localhost. Preview deployments are marked noindex and return an empty sitemap.

app/sitemap.ts returns the public page URLs as XML. It includes the public account pages, which are indexable in production to match the project’s public-page audit requirement. app/robots.ts tells crawlers to avoid workspace and API paths. Robots rules do not protect private data. Authentication and per-user database filters still do that work.

app/opengraph-image.tsx uses Next.js ImageResponse to make a PNG for shared links. Its simple layout reads the color and spacing tokens from app/globals.css because the image renderer does not use the page’s CSS cascade. Public page metadata points to that image. The privacy and terms pages are clearly marked drafts pending legal review.

[Next.js metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) · [Sitemap](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap) · [Robots](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots) · [Open Graph image](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image)

### Environment and deployment

.env.example shows placeholders only. Server-only values such as DATABASE_URL and AUTH_SECRET must remain private. A NEXT_PUBLIC_ variable can be included in browser code at build time. SITE_URL is a public address used by the server to build metadata. It contains no credentials.

lib/db.ts can use verified TLS for hosted MySQL when DATABASE_SSL is true. The build script generates Prisma Client before building Next.js. docs/DEPLOYMENT.md explains the Vercel settings, production migration command, database requirements and launch checks. No deployment was performed.

[Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables) · [Prisma deployment](https://www.prisma.io/docs/orm/v7/prisma-client/deployment/serverless/deploy-to-vercel) · [Auth.js deployment](https://authjs.dev/getting-started/deployment)

## Final Next.js topic checklist

- [x] File-based routes, route groups, dynamic segments and awaited params
- [x] Root and nested layouts, shared navigation and next/link
- [x] Server Components, Client Components, browser APIs and usePathname
- [x] Suspense, streaming, loading.tsx and error.tsx
- [x] not-found.tsx and notFound()
- [x] Server Actions, useActionState, validation and revalidatePath
- [x] Route Handlers for authentication and bill downloads/sharing
- [x] Auth.js sessions and proxy.ts route protection
- [x] Dynamic rendering, Cache Components and static parameters
- [x] next/font/local, Tailwind and CSS design tokens
- [x] Metadata, canonical URLs, Open Graph images and JSON-LD
- [x] sitemap.ts and robots.ts
- [x] Production builds, environment variables and deployment preparation

### Local verification

A mobile Lighthouse 13.9.1 audit of the local production build scored 99–100 for performance and 100 for accessibility, best practices and SEO across the nine public routes. The account pages were rechecked after their indexing metadata was updated. Scores can vary with the environment, so repeat the audit on the deployed domain. Lighthouse was run from a temporary directory and was not added to the app’s dependencies.

## Home page and signed-in navigation

### Session-aware links

components/session-status.tsx is a Client Component. It uses Auth.js's `useSession` to show a Dashboard link and Sign out when a signed-in owner visits a public page. On workspace pages the sidebar or bottom bar already provides dashboard navigation. components/landing/home-entry-link.tsx uses the same session to send the main home-page button to the dashboard for signed-in owners and to signup for visitors.

The home page remains a Server Component. Next.js can render its content and sample bill as HTML while these small Client Components respond to session changes in the browser. Without the session-aware links, returning to the home page would offer signup and leave owners searching for their workspace.

### Navigation and motion

The links use `next/link` for internal navigation. It lets Next.js navigate between pages while keeping shared layouts in place. The receipt in components/landing/receipt-motion.tsx prints line by line after the first-visit splash. Its content is in the HTML from the start. app/globals.css disables the animation under the reduced-motion preference and uses shared tokens for the receipt display and hover effects. Without the motion preference check, visitors who request less movement would still see the print sequence.

- [x] Session-aware navigation in shared layouts
- [x] Small Client Components inside a server-rendered page
- [x] CSS motion preferences and progressive enhancement

[Next.js Link](https://nextjs.org/docs/app/api-reference/components/link) · [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [Auth.js sessions](https://authjs.dev/getting-started/session-management/get-session)

## Theme, scroll navigation and section motion

components/theme-toggle.tsx is a Client Component because it responds to clicks and uses browser storage. The root layout runs the small bootstrap in lib/theme.ts before the first paint. This restores a saved choice without flashing the other theme. Until someone chooses a theme, CSS follows the device preference. The color tokens in app/globals.css use `light-dark()` to pick the matching values. A storage event keeps open tabs in sync.

components/scroll-to-top.tsx shows a button after scrolling down. It moves keyboard focus to the home link and scrolls to the top. With reduced motion enabled, the scroll happens immediately. The button sits above the mobile workspace navigation and is hidden when printing.

components/landing/section-motion.tsx uses an IntersectionObserver to start CSS fade and slide animations as each homepage section enters the viewport. The content is present and visible before JavaScript runs. Where supported, CSS view timelines move the receipt and demo paper slightly as their sections scroll past. Reduced-motion users receive a static page. Browsers without view timelines still get the normal page and section entrances.

- [x] Client Components for browser storage and scroll controls
- [x] Progressive enhancement with IntersectionObserver and CSS view timelines
- [x] Reduced-motion and print styles

## Sticky header and repeatable scroll motion

components/sticky-header.tsx wraps the shared header in app/layout.tsx. The layout keeps it available across routes. CSS makes it sticky, and a small Client Component listens for scrolling to update the progress line and direction. A requestAnimationFrame groups updates before painting. The header stays visible in both directions.

components/landing/section-motion.tsx now observes elements after their first entrance. When an element leaves the viewport, it resets the animation so it can play on the next entrance. Scrolling upward reverses the slide direction. Content stays readable without JavaScript and remains static when reduced motion is requested. The workspace sidebar sits below the sticky header, and anchor links leave room for it.

- [x] Shared sticky layout and scroll progress
- [x] Repeatable directional IntersectionObserver animations
- [x] Reduced-motion and print handling

## Mobile navigation and loading indicators

components/mobile-menu.tsx is a Client Component because opening the menu, handling Escape and closing it when focus moves outside all happen in the browser. It uses `next/link` for page navigation and `usePathname` to highlight the current page. The menu shares workspace destinations with the bottom bar through lib/workspace-navigation.ts. Without the shared list, the two sets of links could drift apart.

components/brand-loader.tsx supplies the four-square mark used in the first-visit splash and the public and workspace `loading.tsx` files. Next.js shows these loading components while a route segment is waiting for content. The skeleton remains visible below the indicator to suggest the upcoming page shape. CSS animates the mark and navigation feedback, and leaves them static for reduced-motion users.

- [x] Responsive disclosure navigation with keyboard dismissal
- [x] Route loading UI and shared loading mark
- [x] Navigation hover and focus feedback
