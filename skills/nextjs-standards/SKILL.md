---
name: nextjs-standards
description: Apply and audit opinionated Next.js 16 App Router standards from Code Base when writing, refactoring, or reviewing Next.js code (app/ routes, layouts, Server and Client Components, 'use cache' and Cache Components, revalidateTag/updateTag, Server Actions, Route Handlers, proxy.ts, metadata, next/image, next/font, next.config). Use for Next.js implementation, code reviews, and PR audits (revisión de Next.js, buenas prácticas Next.js, auditar Server Actions, caché de Next).
---

# Next.js Standards (Code Base)

Opinionated Next.js 16 (App Router) writing and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/nextjs/). Reply in the same language as the user.

## First check — Inspect the target repo

Before writing code or suggesting APIs, read `package.json` and `next.config.*` to match the repo's exact setup:

- **Next.js version:** `cacheComponents`, `updateTag`, `revalidateTag(tag, profile)`, `proxy.ts`, `preload` on `next/image` and `next typegen` are Next.js 16. On Next.js 15 or older, use the equivalents (`middleware.ts`, `priority`, `unstable_cache`, `fetch` cache options) and say so instead of upgrading silently.
- **Cache model:** if `cacheComponents: true` is set, use `use cache`, `cacheLife` and `cacheTag`; do not use `export const dynamic`, `revalidate`, or `runtime = 'edge'` in route segments. If it is not set, keep the existing `fetch` options and route segment config; do not introduce `use cache` unasked.
- **Router:** these rules cover the App Router. Do not mix in Pages Router APIs (`getServerSideProps`, `pages/api`) in `app/`.
- **Proxy:** `proxy.ts` (Node runtime) replaces `middleware.ts` in Next.js 16; there is one file per project.
- **Libraries already in the repo:** reuse the validation (Zod, Valibot), auth (Auth.js, Clerk, Supabase, custom session), ORM, and test tools the repo already has; never add a new one to follow a rule without asking.
- **React Compiler:** if `reactCompiler` is enabled, do not add manual `memo` / `useMemo` / `useCallback` in new code.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/nextjs.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Server Actions and Route Handlers are public endpoints:** in every `'use server'` function and every `route.ts` handler, authenticate the caller, authorize the specific resource (check ownership, never trust ids from the client), and validate all input with a schema, even when the form already validates on the client. Never trust hidden fields for prices, roles, or user ids. A `'use server'` file may export only `async` functions: keep types and constants elsewhere.
- **Authentication is not only in layouts or Proxy:** layouts do not re-render on navigation, and Proxy is only an optimistic check. Verify the session next to the data (a data access layer with `import 'server-only'`), in every Server Action and Route Handler, and return DTOs with only the fields the UI needs, never full database rows.
- **No secrets in the client:** only `NEXT_PUBLIC_` variables reach the browser and they are inlined at build time; never put keys, tokens, or service-role credentials in them. Never import a server-only module (database, secrets) from a Client Component.
- **Async request APIs:** `params`, `searchParams`, `cookies()`, `headers()` and `draftMode()` are asynchronous in Next.js 16; always `await` them (and `await` `params` in `generateMetadata`, `opengraph-image`, `sitemap`). Never access them synchronously.
- **Cache rules:** with Cache Components, never read `cookies()`, `headers()` or `searchParams` inside a `use cache` scope; read them outside and pass the value as an argument. Never cache per-user data in a shared cache. Never leave runtime data access (`cookies`, `fetch` to a dynamic source) outside a `<Suspense>` boundary when the route should be prerendered.
- **Revalidation:** `revalidateTag` requires a second argument in Next.js 16 (`revalidateTag(tag, 'max')`); use `updateTag` only inside Server Actions (read-your-own-writes), never in Route Handlers. A webhook that revalidates must verify the signature (constant-time compare) before invalidating.
- **Server/Client boundary:** keep `'use client'` as low in the tree as possible (never on whole layouts or pages for one hook); pass only serializable props; never call your own Route Handlers from Server Components (call the function directly).
- **XSS and injection:** never use `dangerouslySetInnerHTML` with unsanitized content; JSON-LD must escape `<` (`.replace(/</g, '\\u003c')`); validate user-supplied URLs (allow only `http:` and `https:`; block the rest, such as `javascript:`) and redirect targets.
- **Configuration that breaks production:** do not allow broad `images.remotePatterns` (`hostname: '**'`); do not set `dangerouslyAllowLocalIP` in public deployments; do not disable the Server Action origin check by widening `allowedOrigins` carelessly; set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` on every instance in self-hosted multi-instance deployments.

## Day-to-day conventions (preferred defaults)

- **Server Components by default:** fetch data where it is used, in Server Components, with the ORM or `fetch` directly. Add `'use client'` only for state, effects, browser APIs, or event handlers.
- **Streaming:** wrap slow or dynamic parts in `<Suspense>` with a meaningful fallback, and add `loading.tsx` per segment where it helps. Run independent requests with `Promise.all`; deduplicate per-request work with `React.cache`.
- **Caching with Cache Components:** put `use cache` at the smallest useful level (a data function or a component), set `cacheLife` explicitly, and tag data with `cacheTag` so mutations can invalidate it precisely. Prefer a static shell plus dynamic holes over making the whole route dynamic.
- **Mutations:** use Server Actions with `<form action>` + `useActionState`; return expected errors as state (with the submitted values) and throw only for unexpected failures. After a mutation, call `updateTag` (or `revalidateTag(tag, 'max')` outside actions), `revalidatePath` or `refresh()`, then `redirect` (which throws, so call it outside `try/catch`).
- **Validation errors:** with Zod 4, return `z.flattenError(error).fieldErrors` instead of the whole issue list.
- **Route Handlers:** use them for webhooks, public APIs, and non-UI responses; a segment cannot have both `route.ts` and `page.tsx`. Use `after()` for best-effort work after the response (logs, analytics), never for work that must succeed.
- **Typed routes and props:** use the generated `PageProps`, `LayoutProps` and `RouteContext` helpers (`next typegen`) instead of hand-written `params` types.
- **Metadata:** set `metadataBase` and a `title.template` in the root layout, use `generateMetadata` for dynamic pages, share the data query with the page through `React.cache`, and prefer file conventions (`opengraph-image`, `sitemap`, `robots`, `icon`) over hand-written tags.
- **Assets:** use `next/image` (with `preload` only on the LCP image, `sizes` with `fill`, specific `remotePatterns`), `next/font` in the root layout, and `next/script` with the least aggressive strategy. Do not use `priority` (deprecated in 16) or `images.domains`.
- **Errors:** add `error.tsx` per independent region, `global-error.tsx` (with its own `<html>` and `<body>`), and `not-found.tsx`; use `retry` from `error.tsx` to refetch. Expected failures are returned as values, not thrown.
- **Tooling:** run type check and lint in CI separately (`next build` no longer lints and `next lint` is removed); Turbopack is the default bundler, so a custom `webpack` config needs migration or `--webpack`.

## Community recommendations (recommended, never blocking)

Widely adopted practices from the Next.js documentation and community (Vercel engineering, Lee Robinson, the Next.js production checklist). Suggest them when relevant and explain the benefit, but never block a change or rewrite untouched code because of them.

- **Organize by feature and keep route files thin:** `page.tsx` composes, logic lives next to the feature; private folders (`_components`) and route groups (`(marketing)`) keep URLs clean.
- **Co-locate the data layer:** one `data` module per domain with `server-only`, `React.cache` for per-request dedupe, and `use cache` for cross-request caching.
- **Prefetch deliberately:** rely on `<Link>` prefetching, avoid `prefetch={false}` without reason, and use `instant` navigation checks to find routes that block on dynamic data.
- **Measure real users:** `useReportWebVitals`, Lighthouse in incognito against `next build && next start`, and `next analyze` before adding heavy dependencies.
- **Test pragmatically:** unit-test pure logic with Vitest/Jest and cover async Server Components and flows with E2E tests (Playwright).
- **Observe the server:** `instrumentation.ts` and OpenTelemetry, error reporting from `error.tsx`, and rolling deployments to avoid Server Action version skew.

## Pragmatic scope

- Apply full rigor to production code. In prototypes, tests, and Storybook, stay pragmatic without weakening lint rules in the main config.
- Respect the target repo's conventions (folder layout, naming, auth and data libraries) and stay within the touched diff; never migrate caching models, rename files, or rewrite working routes without asking.

## Mode 1 — Writing or refactoring Next.js

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing. When a rule depends on a missing dependency (e.g., adding Zod), enabling `cacheComponents`, or upgrading Next.js, mention the trade-off before making the change.

## Mode 2 — Reviewing or auditing Next.js

When asked to review a diff, PR, file, or route:

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into three tiers:
   - **Blocking** (unauthenticated or unvalidated Server Actions and Route Handlers, IDOR, secrets or full rows crossing to the client, sync request APIs, runtime data inside `use cache`, unsigned webhooks, XSS in JSON-LD or HTML, unsafe image/proxy config).
   - **Suggestion** (day-to-day conventions, missing `Suspense`, wrong revalidation API, missing `error.tsx`, deprecated Next.js 16 APIs, maintainability).
   - **Recommendation** (community practices; optional, mention briefly and only when they clearly help).
4. For each finding, give `path/to/file.tsx:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
