# Testing

`npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` are release checks. Install Chromium with `npx playwright install chromium`, then run `npm run e2e`.

Browser tests use isolated SQLite state and a local fixture on port 3301. They cover configuration, discovery, provider parameters, streaming Markdown, code controls, edit/resend, regenerate, rate-limit retry, stop, history, search, export, deletion, and mobile sidebar controls. Vitest covers provider URL validation, credential encryption, and stream parsing on both sides of the local server. Live verification requires a Fahriapiai key; use **Test saved connection** and send a short message to a known model.
