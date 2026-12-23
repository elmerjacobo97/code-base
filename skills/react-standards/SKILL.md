---
name: react-standards
description: Apply and audit opinionated React 19 standards from Code Base when writing, refactoring, or reviewing React components (.tsx/.jsx), hooks, Effects, forms and Actions, Suspense and transitions, the React Compiler, and Server Components / Server Functions ('use client', 'use server'). Use for React implementation, code reviews, and PR audits (revisión de React, buenas prácticas React, auditar componentes, hooks, Server Actions).
---

# React Standards (Code Base)

Opinionated React 19 writing and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/react/). Reply in the same language as the user.

## First check — Inspect the target repo

Before writing code or suggesting APIs, read `package.json` (and the framework config, e.g. `next.config.*`) to match the repo's exact versions and tooling:

- **React version:** `useEffectEvent` and `<Activity>` need React 19.2+; stable `<ViewTransition>` and Fragment Refs need 19.3+. On older versions, use the pre-19 equivalents (`forwardRef`, `<Context.Provider>`, `useFormState`) and say so instead of upgrading silently.
- **React Compiler:** if `babel-plugin-react-compiler` or `reactCompiler` is configured, do not add manual `memo` / `useMemo` / `useCallback` in new code. If it is not, memoize only after measuring.
- **Framework:** Server Components, `'use client'` and `'use server'` apply only to RSC frameworks (Next.js App Router, etc.). In a plain Vite/SPA project, skip the server rules.
- **Validation and data libraries:** reuse what the repo already has (Zod, TanStack Query, React Hook Form…); never add a new one to follow a rule without asking.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/react.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Pure render:** never mutate props, state, or module-level variables during render; never read or write `ref.current` during render; never run side effects (fetch, subscriptions, `Date.now()` for logic) in the component body or in a reducer. Copy before `sort` / `splice` / `push` (use `toSorted`, spread, `filter`).
- **Effects only to sync with external systems:** never use `useEffect` to derive state from props/state or to handle user events (compute in render, or run it in the handler). Every Effect that subscribes, polls, or fetches must return its cleanup (`AbortController`, `removeEventListener`, `clearInterval`). Never silence `react-hooks/exhaustive-deps`; fix the design (`useEffectEvent` from Effects only, move logic to the event) and never put an Effect Event in a dependency array.
- **Component identity and lists:** never define a component inside another component, never use `key={index}` or `key={Math.random()}` on lists that reorder, filter, or change; use a stable id. Reset subtree state with `key`, not with an Effect that copies props to state.
- **Server Functions are public endpoints:** in every `'use server'` function, validate the arguments with a schema (they are client-controlled), authenticate the caller, authorize the specific resource, and rate-limit open forms. Never trust hidden fields for prices, roles, or user ids. A `'use server'` module may export only `async` functions: keep types and constants in a separate module.
- **Server/Client boundary:** keep `'use client'` as low in the tree as possible (never on whole layouts or pages just for one hook); pass only serializable props (no class instances or plain functions; Server Functions are allowed); never send full database rows, secrets, or tokens to a Client Component; use `import 'server-only'` on modules that must not reach the bundle.
- **XSS and unsafe URLs:** never use `dangerouslySetInnerHTML` with unsanitized content (sanitize with DOMPurify or avoid it), and validate user-supplied `href` / `src` schemes before rendering them: allow only `http:` and `https:` (plus `mailto:` / `tel:` if needed) and block the rest, such as `javascript:`.

## Day-to-day conventions (preferred defaults)

- **Derive, don't duplicate:** keep minimal state (store the `selectedId`, derive the object), update immutably, and use the functional form (`set(current => ...)`) when the next value depends on the previous one.
- **React 19 idioms in new code:** `ref` as a regular prop (no `forwardRef`), `<Context value>` instead of `<Context.Provider>`, `use(Context)` / `use(promise)`, `useActionState` instead of `useFormState`, and ref callbacks with a block body or a cleanup return.
- **Forms with Actions:** prefer `<form action={...}>` + `useActionState` + `isPending` over `onSubmit` + `preventDefault` + manual loading state. Validate on the server; return expected errors (and the submitted values, since React resets uncontrolled fields after an Action) as state and throw only for unexpected failures. Keep native HTML (`required`, `type`, `autocomplete`, `<label for>`), link errors with `aria-describedby` / `aria-invalid`, and announce results with `role="status"` / `role="alert"`.
- **Optimistic UI:** call `useOptimistic` setters inside an Action or `startTransition`, never from a bare event handler.
- **Data loading:** prefer Server Components, framework loaders, or a data library over `fetch` inside `useEffect`. Start non-critical promises on the server without `await` and read them with `use` under `<Suspense>`; never create the promise passed to `use` during a Client Component's render.
- **Transitions and Suspense:** use `startTransition` for navigation and view changes, not for the `setState` of a controlled text input (use `useDeferredValue`); wrap the `setState` that runs after an `await` inside a transition in its own `startTransition`; put Suspense boundaries where a loading state should appear and pair them with Error Boundaries.
- **`<Activity>`:** use it to keep the state of hidden panels or tabs; pause `<video>`/`<audio>` and close `<iframe>` in a `useLayoutEffect` cleanup because the DOM is not destroyed.
- **Context:** split by update frequency, wrap access in a validating hook (`useTheme`), and stabilize the Provider `value` (or rely on the Compiler); don't use Context for high-frequency state.
- **Hooks:** call them unconditionally and in the same order; extract a custom hook only for repeated stateful logic and name it by intent; a `useXxx` function that calls no hook should be a plain function. Use `useReducer` with typed, past-tense actions and a pure reducer when several actions touch the same state.

## Community recommendations (recommended, never blocking)

Widely adopted practices from the React community (react.dev guidance, Kent C. Dodds, TkDodo, Bulletproof React, Vercel engineering). Suggest them when relevant and explain the benefit, but never block a change or rewrite untouched code because of them.

- **Data loading without waterfalls:** run independent requests with `Promise.all`; start promises early and `await` late; check cheap conditions before awaiting; stream slow sections with `<Suspense>`; deduplicate per-request work in Server Components with `cache()`.
- **Server state is not UI state:** keep server data in a cache (framework loader, TanStack Query, SWR), not in `useState` or a global store; never copy `useQuery` data into state; put every variable used by the `queryFn` in the `queryKey`; co-locate key and fetcher (`queryOptions`); tune `staleTime` before `gcTime`; invalidate after mutations.
- **State structure:** one `status` value instead of contradictory booleans, store ids and derive objects, flatten nested state, lazy initializers (`useState(() => ...)`) for costly values, `initialX` naming when a prop only seeds state, keep state as local as possible, and use `children` to avoid re-rendering static subtrees.
- **Bundle and loading:** `lazy` + `<Suspense>` (declared at module level) for heavy, rarely used components; import directly instead of through barrel files; load analytics and other third-party scripts after hydration; do not over-split; measure with the bundler's analyzer before optimizing.
- **Rendering details:** make `&&` conditions boolean (`count > 0 && ...`), extract `renderXxx()` helpers into real components, and limit props (split or compose with `children`).
- **Testing and accessibility:** query by role and label (`getByRole`, `getByLabelText`) with `screen`, `userEvent`, `findBy*` for async and `queryBy*` for absence, `getByTestId` only as a last resort; mock the network (MSW) instead of `fetch`; prefer integration tests; use semantic HTML (`<button>`, `<label>`), `useId` for associated ids, and `eslint-plugin-jsx-a11y` + `eslint-plugin-testing-library`.
- **Error handling:** place several Error Boundaries around independent regions instead of one global boundary, and report production errors to a tracking service.

## Pragmatic scope

- Apply full rigor to production code. In tests, stories, and prototypes, stay pragmatic (inline components or index keys on static lists are acceptable) without weakening lint rules in the main config.
- Respect the target repo's existing conventions (folder layout, naming, state library) and stay within the touched diff; never rewrite working components or remove existing memoization without asking.

## Mode 1 — Writing or refactoring React

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing. When a rule depends on a missing dependency (e.g., adding Zod), enabling the React Compiler, or upgrading React, mention the trade-off before making the change.

## Mode 2 — Reviewing or auditing React

When asked to review a diff, PR, file, or component:

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (impure render, unsafe or missing-cleanup Effects, unauthenticated or unvalidated Server Functions, leaking server data across the boundary, XSS, broken list identity).
   - **Suggestion** (day-to-day conventions, React 19 idioms, unnecessary memoization, maintainability).
   - **Recommendation** (community practices; optional, mention briefly and only when they clearly help).
4. For each finding, give `path/to/file.tsx:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
