# Roadmap

Spaced-repetition flashcards built with Next.js, PostgreSQL and TypeScript, with a Node (Fastify) API split out later.
I use it for German vocabulary and for tech concepts I want to keep fresh.

## How to read this file

- Each phase has **Build**, **Done when**, and an **Interview story** to rehearse aloud in English.
- Tick a box only when the item is done *and verified*: a test passes, a query is measured, a behavior is observed.
- Tags point to the learning tracker and must not be renamed:
  `[p2]` `[p3]` plan phases · `[b1]` `[b2]` `[b3]` backend blocks ·
  `[prep:react]` `[prep:next]` `[prep:ts]` `[prep:qa]` `[prep:sec]` `[prep:css]` `[prep:arch]` `[prep:scen]` interview-prep areas.
- Frontend comes first. Backend is deliberately "essentials only". Anything in **Later** stays parked until after the offer.

## Two stages

1. **Stage 1, Next.js only (Phases 0–3).** Next talks to Postgres directly from server code, like the official
   Next.js Learn course. All SQL lives in a server-only data layer (`repositories` + `services`), never in
   components or Server Actions. That data layer is the future API.
2. **Stage 2, Node API (Phase 4 onward).** The data layer moves into a Fastify app in `apps/api`.
   Next becomes a BFF: Server Components and Server Actions call the API from the server.

Why this order: a working product sooner, one new thing at a time, and a real "why we split the backend out"
story for interviews instead of an architecture chosen on day one.

## v1 scope

**In:** sign in · decks · cards (front, back, example) · daily review with spaced repetition ·
optimistic grading · basic stats · daily "cards due" email · deployed with a real domain.

**Out of v1:** Redis, AI features, file uploads, admin, sharing decks, mobile app. See **Later**.

---

# Stage 1 — Next.js only

## Phase 0 — Skeleton, deployed on day one `[p2]` `[prep:next]`

**Build**
- [ ] pnpm workspaces from the start: `apps/web`, `packages/shared` (`apps/api` comes in Phase 4)
- [ ] `docker-compose.yml` with Postgres 18; `.env.example` documenting every variable
- [ ] Next.js 16 app in `apps/web`; `src/server/db.ts` (plain TS, one `pg` Pool); one page reads a row from Postgres in a Server Component
- [ ] Deploy now: web on Vercel, Postgres hosted (Neon or Railway). Ship the skeleton, then grow it

**Done when**
- [ ] Fresh clone runs with `docker compose up -d` plus one command
- [ ] A public URL shows data that went browser → Next server → Postgres and back
- [ ] Lint gates the deploy (`eslint . && next build`)

**Interview story:** "What runs on the server and what runs in the browser in this app, and how do you know?"

---

## Phase 1 — Decks and cards, end to end `[p2]` `[b2]` `[prep:next]` `[prep:ts]`

**Build**
- [ ] Schema + migrations: `users`, `decks`, `cards`, `reviews`; `snake_case`, real foreign keys and constraints
- [ ] Raw SQL with `pg` for the first queries (at least 3 stay raw for good), then Drizzle
- [ ] Data layer: `repositories` (SQL only) and `services` (rules), plain TypeScript with no Next imports, so it can move to the API unchanged
- [ ] The door: `src/server/index.ts` with `import 'server-only'` is the only entry point for app code; ESLint `no-restricted-imports` blocks deep imports (alias and relative)
- [ ] Zod schemas in `packages/shared`; every Server Action validates input before calling a service
- [ ] Cursor pagination for cards
- [ ] Next: reads in Server Components, mutations via Server Actions + `useActionState`
- [ ] Caching on purpose: what is cached, and how it's invalidated after each mutation
- [ ] Streaming with Suspense; `loading` / `error` / empty states for every route
- [ ] Service tests (Vitest) against a real test database
- [ ] README section: the Server vs Client Component boundary and why it sits where it does

**Done when**
- [ ] Every input is validated before it reaches business logic
- [ ] Service tests pass against a real database
- [ ] Migrations run forward and back cleanly
- [ ] No SQL outside `repositories`; no `any`, no `SELECT *`, no hardcoded URLs
- [ ] Importing `@/server` from a Client Component fails the build; a deliberate deep import (alias and relative) fails lint

**Interview story:** "Walk me through a mutation: from the form submit to the row in Postgres and back to a fresh UI."

---

## Phase 2 — Review flow and spaced repetition `[p2]` `[prep:react]` `[prep:qa]` `[prep:css]`

The product story, and most of the React interview material.

**Build**
- [ ] SM-2 scheduling as pure functions with unit tests (FSRS, used by modern Anki, as a stretch goal)
- [ ] Services: due cards for today; submit a grade
- [ ] Review screen: flip animation with `transform` / `opacity` only
- [ ] Keyboard-first: Space flips, 1–4 grades; visible focus; screen-reader announcements
- [ ] Optimistic grading with `useOptimistic`: instant UI, rollback on failure
- [ ] Next card prefetched, so a session never waits on the network
- [ ] Review states as a discriminated union: `idle | loading | reviewing | done | error`
- [ ] Stats: due today, streak, reviews per day
- [ ] Component tests with Vitest + RTL (+ MSW for the network)

**Done when**
- [ ] A full review session works with the keyboard only
- [ ] Grading still feels instant on a throttled network
- [ ] I use the app daily for my own interview cards

**Interview story:** "Optimistic UI: what the user sees, what happens when the server says no, and how I tested it."

---

## Phase 3 — Auth `[p2]` `[b3]` `[prep:sec]`

**Build**
- [ ] Session auth by hand: argon2 hashing, session table, `HttpOnly` / `Secure` / `SameSite` cookies
- [ ] `proxy.ts` for redirects only (UX); a real check inside every Server Action and every data read
- [ ] Every query scoped to the current user; one user can never read or change another's cards
- [ ] Decide, and write down, whether to swap in a library (e.g. Better Auth) and why
- [ ] Playwright flow: sign in → review a deck

**Done when**
- [ ] Cross-user access is covered by a test that fails if a check is removed
- [ ] Can explain CSRF and why `SameSite` cookies matter
- [ ] Can explain why `proxy.ts` is not the security boundary

**Interview story:** "Authentication vs authorization in this app, and where each check lives."

---

# Stage 2 — Node API

## Phase 4 — Extract the API `[b1]` `[b3]` `[prep:arch]`

**Build**
- [ ] One evening in `playground/`: raw `node:http` server, zero framework — read the body stream, parse JSON, route, status codes, graceful shutdown
- [ ] Fastify on Node 26 in `apps/api`, `node --watch` with native TS type stripping, `tsc --noEmit`; `GET /health`
- [ ] Move `repositories` and `services` from `apps/web` into `apps/api`; Fastify routes call the same services
- [ ] Routes validate with the same Zod schemas from `packages/shared` (`fastify-type-provider-zod`)
- [ ] One error shape for every route: `{ error: { code, message, details? } }`, with correct status codes
- [ ] Next becomes a BFF: Server Components and Server Actions call the API from the server; `apps/web` no longer imports `pg`
- [ ] Auth handover: decide where sessions are validated (API owns sessions, or Next validates and passes the user to the API with an internal secret) and record it
- [ ] Integration tests (Vitest) against a running API and a real test database
- [ ] Graceful shutdown on `SIGTERM`: stop accepting, finish in-flight requests, drain the `pg` pool
- [ ] Deploy the API (Railway); the browser never calls it directly

**Done when**
- [ ] Wrote a working HTTP server with zero dependencies, and can explain what Fastify adds on top
- [ ] The UI behaves exactly as before the split; the Phase 1–3 tests still pass
- [ ] `apps/web` has no database dependency
- [ ] Can explain CORS end to end: why Postman works and the browser doesn't, and why this setup doesn't need it

**Interview story:** "Why I started with Next.js only, why I split the backend out, and what the split cost."

---

## Phase 5 — Postgres where it shows in interviews `[b2]`

**Build**
- [ ] Seed script: 100k+ cards and reviews for realistic numbers
- [ ] **Slow query:** due-cards query → `EXPLAIN ANALYZE` → composite index `(user_id, due_at)` → remeasure
- [ ] **Concurrency:** the same card graded from two tabs at once → lost update. Reproduce it, then fix with a conditional `UPDATE`, `SELECT … FOR UPDATE`, or a unique constraint, and compare
- [ ] **N+1:** decks list with card counts → spot it in query logs → one query

**Done when**
- [ ] Before/after numbers for the index fix are recorded in **Measurements**
- [ ] Can explain transactions, isolation levels and connection pooling at a whiteboard level

**Interview story:** "Two tabs, one card: the lost update and the three ways I could fix it."

---

## Phase 6 — Production `[b3]` `[p2]` `[prep:scen]`

**Build**
- [ ] One background job in the API: daily "cards due" email, with retries and backoff
- [ ] Sentry on frontend and backend
- [ ] CI: tests run before every deploy; push to main deploys
- [ ] CI: lint and typecheck as their own steps; drop `eslint .` from the `apps/web` build script (it's the gate until CI exists)
- [ ] Real domain
- [ ] Core Web Vitals / Lighthouse before and after one optimization
- [ ] Optional: Stripe "Pro" plan with a webhook that survives being delivered twice

**Breakage drill — pick three**
- [ ] Slow unindexed query → find the latency spike
- [ ] N+1 → spot the exploding query count
- [ ] Hanging downstream API → why you needed a timeout

**Done when**
- [ ] Errors reach Sentry with enough context to debug them
- [ ] Each breakage told as a 2-minute incident story
- [ ] Someone other than me has used it

**Interview story:** "Production got slow — here's how I found out why."

---

## Phase 7 — Polish `[p3]` `[prep:arch]`

- [ ] Before sharing the repo link: remove all interview-prep wording from public docs ("Interview story" lines, "interview" mentions, "after the offer", tracker tags like `[prep:*]`) and move it to private notes
- [ ] README: how to run it, architecture diagram, decisions, trade-offs, what's next
- [ ] 2-minute demo pitch, rehearsed in English
- [ ] Design flash_cards for 1M users, aloud
- [ ] Can explain every architectural choice in 2 minutes

---

## Later — after the offer

Redis caching and rate limiting in depth · AI features (example sentences over SSE, pgvector) ·
file uploads to S3/R2 · admin and shared decks · AWS · Go.

## Decisions log

Date, decision, why, alternatives considered.

- **2026-11-03** — Restarted from scratch; the first prototype is kept in `v0`.
- **2026-11-26** — pnpm instead of npm. Why: what I use everywhere else; strict `node_modules`. Alternative: npm workspaces.
- **2026-11-26** — Next.js only first, Fastify API extracted in Phase 4. Why: a usable product sooner, one new thing at a time,
  and a real story about splitting the backend. Alternative: BFF + API from day one (more setup before anything works).
- **2026-11-26** — Node 26 LTS instead of 24, pinned via `.nvmrc` + `engines: "26.x"`. Why: Active LTS since Oct 2026 and Vercel's default,
  so dev and prod run the same version. Alternative: Node 24 (Maintenance LTS, would need a manual Vercel override).
- **2026-11-26** — pnpm pinned via `packageManager`, no Corepack. Why: Corepack isn't bundled since Node 25; pnpm 12 switches itself
  to the pinned version (verified). Alternative: Corepack installed separately, or pin pnpm in mise.
- **2026-11-26** — Tailwind v4 for the UI, CSS Modules for the review card flip animation. Why: fast UI work and market fit,
  hand-written CSS where it reads better. Alternative: CSS Modules only (more CSS practice, slower UI work).
- **2026-11-26** — ESLint (flat config, `eslint-config-next`) + Prettier with `prettier-plugin-tailwindcss`. Why: Next-specific rules
  (hooks, Image, Link, CWV) and the industry default. Alternatives: Biome or oxlint (faster, but lack some `eslint-config-next` rules).
- **2026-11-26** — One door into the data layer: `src/server/index.ts` is the only file with `import 'server-only'`; deep imports are
  blocked by ESLint. Why: `server-only` throws outside Next, so services/repositories must stay plain to move to Fastify unchanged;
  in Phase 4 only the door's implementation changes. Alternative: `server-only` in every server file (breaks Vitest and Fastify).
  Introduced in Phase 1 with the first service: in Phase 0 there is nothing behind the door to protect.

## Measurements

Before/after numbers from experiments: index fix, Core Web Vitals, review latency.
