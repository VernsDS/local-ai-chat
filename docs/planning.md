# Phase 0 Planning

## Intent

Local-first single-user chat client for Fahriapiai, with private server-side credentials, durable local conversations, streaming responses, and a focused dark developer UI.

## Architecture

Next.js 16 App Router, route handlers, SQLite through Drizzle, and an OpenAI-compatible provider adapter. The browser talks only to local routes; the provider key is encrypted at rest with AES-GCM using `APP_SECRET` and is never sent to client JavaScript.

## Verified API facts

Official sources confirm the public `/v1` base URL, endpoint paths, Bearer authentication, and SSE format. See [API integration](api-integration.md) for the verified contract and live-test limits.

## Data model

`conversations`, `messages`, `settings`, and `provider_configs`, with foreign keys, cascading conversation deletes, and indexes on conversation update time and message conversation/time.

## Testing strategy

Vitest tests validation, credential encryption and the browser stream consumer. Playwright runs the UI and local routes against an isolated API fixture. TypeScript, ESLint, and production build are release gates.

## Phases

1. Foundation: package setup, Tailwind, Drizzle schema, environment validation.
2. UI: responsive sidebar, chat, settings, markdown/code presentation.
3. Provider: model discovery, connection testing, streaming, cancellation.
4. Chat engine: CRUD, context, retry/regenerate/edit, persistence.
5. Advanced: exports, search, settings, rendering polish.
6. QA: static checks, tests, build, security review, README.
