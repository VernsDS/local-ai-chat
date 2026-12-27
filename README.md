# Local AI Chat

<div align="center">

![Local AI Chat](https://img.shields.io/badge/Local%20AI-Chat-0f766e?style=for-the-badge&logo=robot&logoColor=white)
![Open Source](https://img.shields.io/badge/Open%20Source-MIT-22c55e?style=for-the-badge)

**A local-first, privacy-conscious web client for Fahriapiai and OpenAI-compatible APIs.**

[![Windows](https://img.shields.io/badge/Windows-Install-0078D4?style=flat-square&logo=windows&logoColor=white)](#windows)
[![macOS](https://img.shields.io/badge/macOS-Install-000000?style=flat-square&logo=apple&logoColor=white)](#macos)
[![Linux](https://img.shields.io/badge/Linux-Install-FCC624?style=flat-square&logo=linux&logoColor=black)](#linux)
[![Kali Linux](https://img.shields.io/badge/Kali%20Linux-Install-557C94?style=flat-square&logo=kalilinux&logoColor=white)](#kali-linux)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

## Overview

Local AI Chat runs on your computer and is opened in a browser at `127.0.0.1:3000`. The browser communicates with the local Next.js backend. Provider credentials remain server-side, are encrypted at rest, and are never exposed to client-side JavaScript.

> **Current scope:** this repository is the private/local-first application. Public hosting with a server-owned API key, anonymous sessions, quotas, and an allowlisted model catalog is documented in the roadmap and should be added before exposing an instance to the internet.

## Features

- Fahriapiai OpenAI-compatible integration
- Configurable provider URL, API key, and model
- Model discovery through `GET /models`
- Streaming responses with cancellation
- Conversation persistence using SQLite and Drizzle ORM
- Search, rename, delete, Markdown export, and JSON export
- Edit/resend, regenerate, and retry failed requests
- Markdown rendering and syntax-highlighted code blocks
- System prompt, temperature, maximum output tokens, and theme settings
- Dark, light, and system themes
- Local request validation and provider URL allowlisting
- Encrypted API credentials using AES-256-GCM
- Responsive interface for desktop and mobile

## Requirements

| Requirement | Version |
| --- | --- |
| Node.js | 22.14+ on the 22.x line, 24.x (recommended), or 26.x |
| Git | Required to clone the repository |
| npm | Included with Node.js |
| Fahriapiai | API key and an available model ID |

## Installation

### Windows

Install [Git for Windows](https://git-scm.com/download/win) and Node.js 24 LTS from [nodejs.org](https://nodejs.org/), then open **PowerShell**:

```powershell
git clone https://github.com/VernsDS/local-ai-chat.git
cd local-ai-chat
npm ci
Copy-Item .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `.env.local` as `APP_SECRET`, then start the application:

```powershell
npm run dev
```

Open <http://127.0.0.1:3000>.

### macOS

Install Node.js 24 LTS from [nodejs.org](https://nodejs.org/). If Git is missing, run `xcode-select --install`.

Then:

```bash
git clone https://github.com/VernsDS/local-ai-chat.git
cd local-ai-chat
npm ci
cp .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set `APP_SECRET` in `.env.local` to the generated value, then run `npm run dev` and open <http://127.0.0.1:3000>.

### Linux

Install Git with your package manager and Node.js 24 LTS from [nodejs.org](https://nodejs.org/). If you use [nvm](https://github.com/nvm-sh/nvm#installing-and-updating), open a new shell after installing it, then run:

```bash
nvm install 24
nvm use 24
```

Then:

```bash
git clone https://github.com/VernsDS/local-ai-chat.git
cd local-ai-chat
npm ci
cp .env.example .env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set `APP_SECRET` in `.env.local` to the generated value, then run `npm run dev` and open <http://127.0.0.1:3000>.

#### Kali Linux

Install Git and the build tools needed if SQLite must compile from source:

```bash
sudo apt update
sudo apt install git curl python3 build-essential
```

Continue with the Linux installation commands above.

If `npm ci` fails while compiling `better-sqlite3`, install Python 3 and the native compiler for your system: Visual Studio Build Tools with **Desktop development with C++** on Windows, Xcode Command Line Tools on macOS, or your Linux distribution’s C/C++ build tools. Then rerun `npm ci`. See the [node-gyp prerequisites](https://github.com/nodejs/node-gyp#installation) for details.

## Configuration

Copy `.env.example` to `.env.local`:

```env
APP_SECRET=replace-with-a-random-secret-at-least-32-characters-long
DATABASE_PATH=./data/local-ai-chat.db
# Optional: exact additional HTTPS API base URLs approved by you.
# ALLOWED_PROVIDER_URLS=https://example.com/v1
```

Generate a secure `APP_SECRET` with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Do not commit `.env.local`, API keys, or the SQLite database. The application binds to `127.0.0.1` by default.

## First use

1. Open **Settings**.
2. Set the base URL to `https://ai.fahridev.my.id/v1`.
3. Enter your Fahriapiai API key.
4. Enter an available model ID from your Fahriapiai account. Model discovery runs after settings are saved.
5. Click **Save settings**.
6. Click **Test saved connection**.
7. Start a chat.

The public Fahriapiai API documentation confirms the OpenAI-compatible `/chat/completions` and `/models` endpoints, Bearer authentication, and standard SSE streaming.

## Development commands

```bash
npm run dev        # Start local development server
npm run build      # Create production build
npm start          # Start production server
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm test           # Unit tests
npx playwright install chromium
npm run e2e        # Playwright browser tests
```

The Playwright suite uses an isolated local provider fixture. It does not send test messages to Fahriapiai or consume API credits.

## Security model

- API keys are stored encrypted in SQLite using AES-256-GCM.
- API keys are never returned by the local API.
- Provider calls happen only from the backend.
- Remote provider URLs must be HTTPS and explicitly approved.
- Raw HTML is excluded from Markdown rendering.
- API error bodies and authorization headers are not forwarded to the browser.
- Keep `.env.local`, `APP_SECRET`, and `data/local-ai-chat.db` private.

## Public hosting roadmap

The current app is designed for one trusted local user. Before public deployment, add a separate `APP_MODE=public` deployment path with:

- Server-only `PROVIDER_API_KEY` and `PROVIDER_BASE_URL`.
- A server-controlled `PUBLIC_MODELS` allowlist.
- No public provider settings page or provider configuration endpoint.
- Anonymous HttpOnly sessions.
- Per-session and per-IP rate limits.
- Request and token quotas.
- Image upload validation and cleanup.
- Ephemeral public conversations by default.
- CAPTCHA or authentication if abuse requires it.
- Reverse proxy TLS, security headers, request logging without secrets, and monitoring.

Public visitors should be able to chat and select an approved model only. They must never be able to read, replace, or use your provider API key directly.

## Contributing

1. Fork the repository.
2. Create a branch: `git switch -c feature/my-change`.
3. Install dependencies with `npm ci`.
4. Add or update tests for behavior changes.
5. Run `npm run typecheck && npm run lint && npm test && npm run build`.
6. Open a pull request describing the change.

Please do not include API keys, personal chat logs, SQLite databases, or generated build files in pull requests.

## License

Released under the [MIT License](LICENSE).
