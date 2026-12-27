# Fahriapiai API integration

Sources: [official site](https://ai.fahridev.my.id/), its [public configuration](https://ai.fahridev.my.id/api/public), and its [served documentation script](https://ai.fahridev.my.id/app.js).

| Item | Verified from official material |
| --- | --- |
| Base URL | `https://ai.fahridev.my.id/v1` |
| Chat | `POST /chat/completions` with JSON |
| Models | `GET /models`; live endpoint returned 401 without credentials |
| Authentication | `Authorization: Bearer <API key>` |
| Streaming | `stream: true`, SSE `data:` events with `choices[].delta.content`, terminated by `data: [DONE]` |
| Request parameters used | `model`, `messages`, `temperature`, `max_tokens`, `stream`; public maximum output cap is 200,000, subject to model/account limits |

The OpenAI SDK sends API requests; an SSE parser checks for the documented `[DONE]` event and distinguishes a complete response from an interrupted one. The local backend validates chunk and model envelopes, emits newline-delimited JSON to the browser, and maps upstream failures to safe messages. Live authenticated request behavior and model-specific limits require a real key. Model IDs are configurable and no IDs are hard-coded.
