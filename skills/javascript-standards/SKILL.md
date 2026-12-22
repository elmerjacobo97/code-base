---
name: javascript-standards
description: Apply and audit opinionated JavaScript and Web/Node runtime standards from Code Base when writing, refactoring, or reviewing .js/.mjs/.cjs files or runtime logic in .ts/.tsx (async/await, fetch, AbortController, DOM events, Intl/dates, immutability, Map/Set, ES modules, bundle size). Complements typescript-standards without duplicating type rules. Use for JavaScript/runtime code reviews, PR audits, and implementation (revisión de JavaScript, buenas prácticas JS, auditar runtime JS).
---

# JavaScript Runtime Standards (Code Base)

Opinionated JavaScript and Web/Node runtime standards distilled from [Code Base](https://codebase.elmerjacobo.dev/javascript/). Applies to `.js`/`.mjs`/`.cjs` and to the runtime behavior of `.ts`/`.tsx` files (without duplicating the static-type rules in `typescript-standards`). Reply in the same language as the user.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/javascript.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Safe async & `fetch` boundaries:** check `response.ok` before `response.json()`, set timeouts with `AbortSignal.timeout(ms)` (or `AbortSignal.any(...)` when combining with caller cancellation), build URLs/queries with `new URL()` / `URLSearchParams` (never raw string interpolation), and avoid `async` callbacks in `forEach` or swallowed `catch {}` blocks.
- **Idempotent retries & safe error responses:** bound retries with exponential backoff and retry **only** idempotent operations (`GET` / reads / idempotency-key requests, never unprotected `POST`). Throw `Error` instances chained via `{ cause: error }`, and never expose `error.message` or `error.stack` from internal failures to HTTP clients.
- **XSS, dynamic code, prototype pollution & ReDoS:** never use `eval()`, `new Function()`, or string `setTimeout()`; never inject untrusted strings into `innerHTML`; never pass user-controlled paths to `import()`; never pass unescaped user input to `new RegExp()`; use `Map` or `Object.create(null)` for user-keyed lookups and `Object.hasOwn(obj, key)` instead of `in` / `obj.hasOwnProperty`; sanitize `__proto__`, `constructor`, and `prototype` in deep merges; never mutate built-in prototypes.
- **Non-blocking event loop & safe parsing:** never run synchronous Node I/O (`readFileSync`, `execSync`) inside request handlers, offload CPU-heavy work off the main thread (`Worker` / `worker_threads`), and wrap `JSON.parse()` in `try/catch` for untrusted sources (`localStorage`, cookies, external payloads).
- **Safe primitives & IDs:** never use `Math.random()` for IDs or tokens (use `crypto.randomUUID()` / `crypto.getRandomValues()`), never use IEEE 754 `number` floats for money (use integer cents or `bigint`), and keep IDs beyond `Number.MAX_SAFE_INTEGER` as `string` or `bigint`.

## Day-to-day conventions (preferred defaults)

- **Functions & modules over `class`:** prefer plain functions and ES modules with **named exports** by default (use `default` only when required by a framework); reserve `class` (with `#` private fields and ≤2 inheritance levels) for `Error` subclasses, stateful resource lifecycles, or APIs that require it.
- **Modern, readable iteration & immutability:** use `map`/`filter` for simple transforms, `for...of` for `await`, early returns, or multi-step logic, and `Object.groupBy()`/`Map` instead of complex `reduce` (never `{ ...acc, [k]: v }` inside loops). Use `toSorted()`, `toReversed()`, `toSpliced()`, and `structuredClone()` instead of mutating inputs or `JSON.parse(JSON.stringify(...))`.
- **Clean concurrency & cancellation:** run independent async work with `Promise.all` (bounded in batches for large sets, not serialized `await` waterfalls), and cancel in-flight requests in SPA cleanups ignoring intentional `AbortError`.
- **DOM & events:** use `event.target.closest(...)` in delegation, `{ signal }` for temporary listeners, `{ passive: true }` on `scroll`/`wheel`/`touchstart` listeners without `preventDefault()`, avoid needless `stopPropagation()`, and batch DOM reads before DOM writes to prevent layout thrashing.
- **Native Web APIs over bloat:** use `Intl.DateTimeFormat` / `Intl.NumberFormat` (instantiated outside loops, with `timeZone: 'UTC'` for calendar-only dates and `Number.isNaN(date.getTime())` checks) instead of `moment.js`; use `===`, explicit conversions, `??` (when `0`/`''`/`false` are valid), and `Number.isNaN()`.
- **Lean bundles:** avoid large barrel files (`index.ts`/`index.js` re-exporting everything), top-level module side effects, and importing whole utility/icon packages on the initial bundle.

## Pragmatic scope

- Apply full rigor to production code. In tests, fixtures, and one-off build/CLI scripts, stay pragmatic (e.g., synchronous `fs` helpers in CLI build scripts are fine).
- Respect the target repo's existing conventions and stay within the touched diff; never refactor untouched files without asking.

## Mode 1 — Writing or refactoring JavaScript / runtime logic

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing. When replacing or avoiding a heavy dependency (e.g., `Intl` instead of `moment`, `structuredClone` instead of `lodash.cloneDeep`) conflicts with an existing repo convention, mention it briefly.

## Mode 2 — Reviewing or auditing JavaScript / runtime logic

When asked to review a diff, PR, or file (`.js`/`.mjs` or runtime behavior in `.ts`/`.tsx`):

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (runtime bugs, unvalidated/unbounded `fetch`, XSS, prototype pollution, unhandled promises, blocking sync I/O, unsafe IDs/money).
   - **Suggestion** (readability, immutability, bundle size, native APIs, DOM efficiency).
4. For each finding, give `path/to/file.js:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
