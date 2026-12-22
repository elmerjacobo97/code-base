---
name: typescript-standards
description: Apply and audit opinionated TypeScript standards from Code Base when writing, refactoring, or reviewing .ts/.tsx files, .d.ts declarations, runtime validation boundaries, or tsconfig.json. Use for TypeScript implementation, code reviews, PR audits, and tsconfig setup (revisión de TypeScript, buenas prácticas TS, auditar código TS).
---

# TypeScript Standards (Code Base)

Opinionated TypeScript writing and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/typescript/). Reply in the same language as the user.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/typescript.md` (every topic in one file).

## Blocking rules (never ship in production `src/`)

- **No unsafe escape hatches:** never introduce `any`, silencing `as` / `as unknown as`, `!` non-null assertions, or `@ts-ignore`. If blocked by a real third-party type bug, use `@ts-expect-error` with an explanation.
- **Validate untrusted boundaries at runtime:** never trust `res.json() as T`, `JSON.parse(...) as T`, `getJson<T>`, or `process.env.KEY!`. Use the repo's existing validator (Zod, Valibot, ArkType…); if none is installed, propose Zod. Derive static types from the schema (`z.infer`) instead of duplicating types.
- **Safe errors & serialization:** treat `catch (error)` as `unknown`, chain original errors via `{ cause: error }`, never return raw `error.stack` or `error.cause` to HTTP clients, and never rely on `Omit<T, 'secret'>` to hide sensitive fields at runtime (select fields explicitly when serializing).
- **Strict compiler & clean module boundaries:** keep `strict: true` and `verbatimModuleSyntax: true` (never loosen `tsconfig.json` to silence errors; recommend `noUncheckedIndexedAccess: true` when setting up or tightening `tsconfig.json`), use `import type` / `export type`, and never add wildcard `declare module '*'`.

## Day-to-day conventions (preferred defaults)

- **`type` over `interface`:** use `type` by default for objects, unions, intersections, and aliases; reserve `interface` for module augmentation or extensible class contracts.
- **No `enum`:** use `as const` objects/arrays + literal union types instead of TypeScript `enum`.
- **Discriminated unions + exhaustiveness:** model closed states with a literal discriminant (`kind`, `type`, or `status`) and an `assertNever` branch in `switch`, instead of bags of optional properties.
- **Hybrid error handling:** use `throw new Error('context', { cause })` by default; return a discriminated result (`{ ok: true; data: T } | { ok: false; error: E }`) for expected domain failures (payments, permissions, validation).
- **`undefined` over `null`:** prefer `undefined` in internal code; accept `null` only at external boundaries (DB, JSON APIs, DOM).
- **Inference & immutability:** let TypeScript infer local variables and internal helpers; annotate parameters and return types on exported/public functions. Use `readonly` on shared or config structures without adding noise to trivial locals.
- **Readable types:** avoid single-use generics, unnecessary function overloads (prefer parameter unions), and deep recursive conditional types that slow down `tsc`.

## Pragmatic scope

- Apply full rigor to production code (`src/`). In tests, mocks, and fixtures, stay pragmatic (bounded test helpers or narrow casts are acceptable when they avoid brittle boilerplate) without weakening the main `tsconfig.json`.
- Respect the target repo's existing conventions and stay within the touched diff; never refactor untouched files or tighten a legacy `tsconfig.json` without asking.

## Mode 1 — Writing or refactoring TypeScript

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing. When a rule depends on a missing dependency (e.g., adding Zod) or changing a repo-wide `tsconfig.json`, mention the trade-off before making the change.

## Mode 2 — Reviewing or auditing TypeScript

When asked to review a diff, PR, file, or `tsconfig.json`:

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (runtime bugs, security gaps, unsafe escape hatches, unvalidated boundaries, loosened `tsconfig`).
   - **Suggestion** (day-to-day conventions and maintainability improvements).
4. For each finding, give `path/to/file.ts:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
