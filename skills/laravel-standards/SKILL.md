---
name: laravel-standards
description: Apply and audit opinionated Laravel (PHP) standards from Code Base when writing, refactoring, or reviewing Laravel PHP applications (controllers, Form Requests, Policies, Eloquent models, migrations, transactions, queues/jobs, Sanctum auth, API Resources, Pest/PHPUnit tests, bootstrap/app.php). Use for Laravel PHP implementation, code reviews, and PR audits (revisión de Laravel, buenas prácticas Laravel PHP, auditar código Laravel).
---

# Laravel (PHP) Standards (Code Base)

Opinionated **Laravel (PHP)** implementation and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/laravel/). Applies specifically to Laravel on PHP (not non-PHP variants). Reply in the same language as the user.

## First check — Inspect the target repo

Before writing code or suggesting syntax, read `composer.json` to match the repo's exact versions and tooling:

- **Laravel version:** use `bootstrap/app.php` (never legacy `app/Http/Kernel.php` or `RouteServiceProvider`) on Laravel 11+; use PHP attributes (`#[Fillable]`, `#[Hidden]`, `#[Scoped]`) only when supported by the installed Laravel version, otherwise use the standard properties (`protected $fillable`, `protected $hidden`, `scoped()`).
- **Test runner:** match the installed runner (**Pest** or **PHPUnit**); propose **Pest** when setting up a new project.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/laravel.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Mass assignment & validation:** never pass `$request->all()` or unvalidated `$request->input()` to `create()`, `update()`, or `fill()`. Always validate with a dedicated Form Request (type + bounds, not just `required`), pass `$request->validated()` / `$request->safe()->only([...])`, and declare an explicit fillable allowlist (`$fillable` / `#[Fillable]`, never `Model::unguard()` or empty guarded).
- **SQL injection & unsafe queries:** never interpolate variables inside `DB::raw()`, `whereRaw()`, `selectRaw()`, or `orderByRaw()` (always use `?` bindings), and always allowlist dynamic `orderBy()` columns and sort directions (`asc`/`desc`).
- **Authorization & IDOR:** authentication (`auth` / `auth:sanctum`) is not authorization. Enforce Policies/Gates server-side on every resource action, scope listings by user/tenant, and use `->scopeBindings()` on nested routes (`/teams/{team}/invoices/{invoice}`).
- **Auth, CSRF & secrets:** never call `env()` outside `config/*.php` (breaks under `config:cache`). Regenerate sessions on login, invalidate + regenerate CSRF token on logout, never disable CSRF on web routes without cryptographic webhook verification (e.g. HMAC), never issue Sanctum tokens with `['*']` and no `expiresAt`, throttle auth endpoints, and never expose internal error details or leak sensitive columns (`password`, tokens).
- **Data integrity, transactions & migrations:** wrap multi-write and balance/inventory updates in `DB::transaction()` (with `lockForUpdate()` where concurrency applies), never run external HTTP calls or emails inside an open transaction, dispatch jobs with `->afterCommit()`, never edit already-run migrations, never suggest `migrate:fresh`/`db:wipe` on real databases, and store money as integer cents or `decimal` (never `float`).
- **Octane / queue state isolation:** never bind stateful services with `singleton()` (use `scoped()` or keep services stateless), and make jobs idempotent with explicit `tries`, `backoff`, and `timeout`.

## Day-to-day conventions (preferred defaults)

- **Strict modern PHP:** start PHP files with `declare(strict_types=1);`, type all parameters, return types, and properties, use Backed Enums with casts instead of magic strings, and use `readonly` classes/DTOs when passing structured data improves clarity.
- **Thin controllers + Action classes:** keep controllers thin (Form Request → Policy → single-responsibility Action class under `app/Actions/` → response). Use Eloquent directly inside Actions; avoid adding a Repository abstraction layer unless there is a concrete need.
- **API Resources for JSON:** always serialize JSON responses through `JsonResource` / `ResourceCollection` using `whenLoaded()` for relations to lock the response contract and prevent accidental column leaks or N+1 queries.
- **N+1 & query discipline:** enable `Model::shouldBeStrict(! $this->app->isProduction())` in `AppServiceProvider::boot()`, eager-load relations with `with()` / `loadMissing()`, aggregate in SQL (`withCount`, `exists()`, `count()`), and batch large updates with `chunkById()` / `lazyById()` (never `chunk()` while mutating the filtered column).
- **Routing & lifecycle hygiene:** name routes (`->name()`), avoid route closures (breaks `route:cache`), keep `register()` pure (no DB/service calls), and keep global middleware free of heavy DB queries.
- **Testing:** prioritize **Feature tests** with `RefreshDatabase`, Factories with expressive states, `Http::preventStrayRequests()`, and `Queue::fake()` / `Mail::fake()` / `Http::fake()`. Cover happy path (`200`/`201`), validation failure (`422`), and unauthorized access (`401`/`403`) — asserting both response and DB state.

## Pragmatic scope

- Respect the target repo's existing folder conventions (e.g., if it already uses `app/Services/` or modular domains, match it) and stay within the touched diff without refactoring untouched files.
- Do not add `declare(strict_types=1);` to untouched legacy files; apply it to new files and modified classes when compatible with the repo.

## Mode 1 — Writing or refactoring Laravel PHP

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing. Always check `composer.json` first so syntax (Laravel 11/12 vs 13+, PHP version, Pest vs PHPUnit) matches the repo.

## Mode 2 — Reviewing or auditing Laravel PHP

When asked to review a diff, PR, or Laravel files:

1. Check `composer.json` (if present) and read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (SQLi, mass assignment, IDOR/missing Policy, `env()` outside `config/`, HTTP inside `DB::transaction()`, missing `afterCommit()`, N+1 on list endpoints, unthrottled/broken auth, unsafe migrations, stateful `singleton`).
   - **Suggestion** (fat controllers, missing API Resource/`whenLoaded()`, missing strict types/enums, missing `403`/`422` tests, route closures).
4. For each finding, give `path/to/file.php:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
