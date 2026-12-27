# Contributing

Thanks for contributing to Local AI Chat.

## Before opening a pull request

- Never commit `.env.local`, API keys, chat history, SQLite databases, or generated output.
- Keep provider calls server-side.
- Validate external input with Zod.
- Add tests for behavior changes.
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

## Pull requests

Use a focused branch and explain the user-visible behavior, security impact, and verification commands. UI changes should include responsive behavior notes. Provider changes should document which OpenAI-compatible assumptions were verified.
