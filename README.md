# flash_cards

Spaced-repetition flashcards: decks, cards, daily review, stats.
Built with Next.js 16, PostgreSQL and TypeScript. A Node (Fastify) API is split out of the Next app in Phase 4.

## How it's built

1. **Next.js only.** Server Components and Server Actions talk to Postgres through a server-only data layer.
2. **Node API.** That data layer moves into a Fastify API; Next calls it from the server.

The reasoning is in the decisions log in [`ROADMAP.md`](./ROADMAP.md).

> Restarted from scratch in November 2026. The first prototype lives in the `v0` branch.

## v1 scope

Sign in · decks · cards · daily review with spaced repetition · optimistic grading ·
basic stats · daily "cards due" email · deployed with a real domain.

Not in v1: AI features, file uploads, sharing decks, admin.

## Run it

_Coming in Phase 0._

## Architecture and decisions

_See `CLAUDE.md` for now; a diagram and trade-offs land here in Phase 7._

## Roadmap

See [`ROADMAP.md`](./ROADMAP.md).
