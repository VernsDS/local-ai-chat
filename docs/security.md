# Security

- Development and production bind to `127.0.0.1`. Mutation handlers verify the request host and browser origin; JSON mutation payloads are validated with Zod. This application assumes a trusted local user and does not have accounts.
- The API key is accepted by the local backend over loopback and is never returned by any API. It is stored with AES-256-GCM using a random nonce and a key derived from the environment-only `APP_SECRET`. Use a randomly generated secret. Keep the database and secret private.
- Outbound requests use only the official Fahriapiai base URL or exact administrator-approved URLs. Redirects are rejected. A changed provider URL requires a new key. Only approve endpoints you trust with conversation content and credentials.
- Upstream error bodies are not forwarded. Markdown excludes raw HTML and remote images and uses Streamdown’s default sanitization.
