# Architecture

The browser renders React components and calls local `/api/*` route handlers. Routes validate Zod input, use repository functions for SQLite, and call the OpenAI SDK through `src/lib/ai/provider.ts`. The chat route reads the stored transcript, streams validated text deltas to the browser as newline-delimited JSON, and passes cancellation upstream. Settings, conversation history, and transcripts are loaded through the local API. UI components are grouped by chat, history, models, and settings.
