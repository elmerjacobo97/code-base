---
name: engineering-standards
description: Apply and audit stack-agnostic software engineering and web standards from Code Base when designing architecture or module boundaries, building HTTP/REST APIs, hardening web security (OWASP), optimizing web performance/caching, or configuring technical SEO. Complements language and framework skills (typescript-standards, javascript-standards, laravel-standards). Use for architecture reviews, API design, security/performance/SEO audits, and clean code reviews (arquitectura, código limpio, diseño de APIs, seguridad web, rendimiento, SEO técnico).
---

# Engineering & Web Standards (Code Base)

Stack-agnostic architecture, clean code, HTTP/API design, web security, performance, and technical SEO standards distilled from [Code Base](https://codebase.elmerjacobo.dev/conceptos/). Applies across any language or framework without duplicating language- or framework-specific rules. Reply in the same language as the user.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/conceptos.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Web security & OWASP:** enforce resource-level authorization on every read and write (never rely on authentication alone — prevent IDOR); never hardcode secrets or expose them in public client env vars (`NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`); sanitize any user-supplied HTML with a proven sanitizer (e.g. DOMPurify) before using `innerHTML` / `dangerouslySetInnerHTML` / `v-html` / `{@html}`; never interpolate user input into SQL or shell commands; never combine `Access-Control-Allow-Origin: *` with `credentials: true` or disable TLS checks (`rejectUnauthorized: false`); hash passwords with `Argon2id` or `bcrypt` (never `SHA-256`/`MD5`); enforce payload/upload size limits and rate limiting on auth and expensive endpoints.
- **HTTP semantics & safe APIs:** never mutate state on `GET` requests; return real HTTP status codes (never `200 OK` with `{ ok: false }`); distinguish `401` (unauthenticated) from `403` (unauthorized) and `400` from `422`; enforce bounded pagination (`limit` cap) on list endpoints; never expose internal exception messages, SQL, or stack traces in `500` responses (log internally with a `requestId` and return a generic message + `requestId`); never serialize raw DB models with internal/sensitive fields.
- **Private cache safety:** never set `Cache-Control: public` on responses that depend on cookies or `Authorization` (use `private, no-store` or proper `Vary`).
- **JSON-LD / HTML safety:** escape `<` as `\u003c` when serializing dynamic JSON-LD into `<script>` tags.

## Day-to-day conventions (preferred defaults)

- **Clean architecture & pragmatism:** follow the **rule of three** (do not create generic abstractions, `IFooRepository`, or factories for a single implementation); push I/O to the edges so domain logic stays pure and testable; keep dependencies one-way (domain logic must not import HTTP `Request`/`Response` or UI components); organize growing apps by **feature / vertical slice**; prefer composition over inheritance (>2 levels is a smell).
- **Readable code:** prefer early returns to avoid deep nesting, focused functions, and explicit domain names (`approveInvoice`, `retryableError`) over vague ones (`handleData`, `processItem`).
- **API contracts & resilience:** use `Idempotency-Key` on critical `POST` operations (payments, orders), prefer cursor pagination over `OFFSET` on large tables, configure timeouts and rate limits (`429` + `Retry-After`), and return a consistent error contract across the API (RFC 9457 Problem Details or `{ error: { code, message, requestId } }`).
- **Web performance (Core Web Vitals):** measure before optimizing; set explicit `width`/`height` or `aspect-ratio` on images/media (CLS); never put `loading="lazy"` on the above-the-fold hero image (LCP); serve modern image formats (`WebP`/`AVIF`) and self-hosted fonts with `font-display: swap`; split heavy JS with dynamic `import()` and avoid O(n²) nested `.find()`/`.includes()` inside list loops; use content-hashed filenames with `immutable` caching.
- **Technical SEO & AI discoverability (public pages):** use SSG/SSR with clean semantic HTML (`<main>`, `<article>`, `<time datetime>`) so both search engines and non-JS LLM crawlers read real content; one clear `<h1>` and ordered heading hierarchy; unique `<title>` and `<meta name="description">`; absolute URLs for `canonical` and `og:image`; real HTTP `404` + `noindex` on missing/private/staging pages (no soft 404s); real `<a href>` links for navigation (never `<div onClick>`); auto-generated `sitemap.xml` and explicit AI crawler policy in `robots.txt` (separating search/citation bots from training bots); expose `/llms.txt` on docs/product/content sites and include `author`/`dateModified`/`sameAs` in JSON-LD.
- **Formatting, linting & static checks:** respect the repo's existing formatter/linter (never introduce a second conflicting formatter such as Prettier alongside Biome), never silence real issues with blanket `eslint-disable`/`biome-ignore`, run the repo's read-only checks (`format:check`, `lint`, `pint --test`, `tsc`) before finishing, and keep mechanical style rules in tooling/CI rather than in agent memory files. For new JS/TS projects, prefer Biome (or Oxlint + Prettier when `.astro`/`.md`/`.vue` support is needed); for Laravel/PHP, use Pint + Larastan.

## Pragmatic scope

- Apply only the sections relevant to the task (e.g., skip SEO rules on an internal backend API; skip HTTP rules on a pure domain library).
- Respect the target repo's existing folder conventions and stay within the touched diff; never reorganize unrelated directories without asking.

## Mode 1 — Designing or implementing

Apply the relevant **Blocking rules** and **Day-to-day conventions** proactively while designing modules, endpoints, caching, security boundaries, or public pages.

## Mode 2 — Reviewing or auditing

When asked to review an architecture proposal, API, PR, or web page:

1. Read `references/index.md`, open the topics relevant to the touched scope, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (IDOR, XSS/SQLi/command injection, leaked secrets, `public` cache on private data, state-mutating `GET`, stack traces in `500`, unbounded list endpoints, soft 404s on public pages).
   - **Suggestion** (premature abstractions, god controllers, domain importing HTTP/UI, inconsistent error contract, CLS/LCP issues, O(n²) loops, missing canonical/headings).
4. For each finding, give `path/to/file:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
