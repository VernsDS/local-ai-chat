# Database

SQLite is stored at `DATABASE_PATH`, default `data/local-ai-chat.db`. Startup applies the versioned migration in `drizzle/`. Foreign keys are enabled per connection.

| Table | Purpose |
| --- | --- |
| `conversations` | Title, last-used model, system prompt snapshot, timestamps |
| `messages` | Ordered user/assistant transcript, with a cascading conversation foreign key |
| `settings` | Validated JSON for chat preferences |
| `provider_configs` | One active provider with encrypted credentials |

History is indexed by last activity and messages by conversation and creation time. Settings writes, transcript changes for resend/regenerate, and assistant commits are transactional. A single running instance guards concurrent generation per conversation.
