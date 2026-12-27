# Local AI Chat

## Development

- Use strict TypeScript and keep provider calls server-side.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before release.
- SQLite data belongs in `data/`; never commit secrets or database files.
- Fahriapiai is accessed through the configurable OpenAI-compatible adapter.

## Architecture

The Next.js App Router provides the UI and local route handlers. Drizzle owns SQLite persistence. Provider adapters live in `src/lib/ai`, validation in `src/lib/validation`, and security helpers in `src/lib/security`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
