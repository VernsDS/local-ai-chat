import OpenAI from 'openai';
import { EventSourceParserStream } from 'eventsource-parser/stream';
import { z } from 'zod';
import { providerSchema } from '../validation/schemas';

export function createClient(baseURL: string, apiKey: string) {
  const approved = providerSchema.parse({ baseUrl: baseURL, apiKey, defaultModel: 'validation' });
  return new OpenAI({ baseURL: approved.baseUrl, apiKey, maxRetries: 0, timeout: 120000, logLevel: 'off',
    fetch: (input, init) => fetch(input, { ...init, redirect: 'error', signal: init?.signal }) });
}

const chunk = z.object({ choices: z.array(z.object({ delta: z.object({ content: z.string().nullish() }) })) });

export async function openCompletion(client: OpenAI, input: OpenAI.Chat.ChatCompletionCreateParamsStreaming, signal: AbortSignal) {
  const response = await client.chat.completions.create(input, { signal }).asResponse();
  if (!response.body || !response.headers.get('content-type')?.toLowerCase().startsWith('text/event-stream')) {
    await response.body?.cancel();
    throw new Error('Expected an SSE response');
  }
  return response.body.pipeThrough(new TextDecoderStream(), { signal })
    .pipeThrough(new EventSourceParserStream({ maxBufferSize: 2_000_000 }), { signal });
}

export async function* completionText(events: Awaited<ReturnType<typeof openCompletion>>) {
  for await (const event of events) {
    if (event.data === '[DONE]') return;
    if (event.event === 'error') throw new Error('Upstream stream error');
    const text = chunk.parse(JSON.parse(event.data)).choices[0]?.delta.content;
    if (text) yield text;
  }
  throw new Error('Provider stream ended before [DONE]');
}

export async function listModels(baseURL: string, apiKey: string, signal?: AbortSignal) {
  const result = await createClient(baseURL, apiKey).models.list({ signal });
  const models = z.array(z.object({ id: z.string().min(1) })).parse(result.data);
  return [...new Set(models.map(model => model.id))].sort();
}

export function providerError(cause: unknown) {
  if (cause instanceof OpenAI.APIError) {
    if (cause.status === 401 || cause.status === 403) return 'Provider rejected the API key.';
    if (cause.status === 402) return 'Provider balance is insufficient.';
    if (cause.status === 429) return 'Provider rate limit reached. Try again shortly.';
    if (cause.status === 404) return 'Provider endpoint or model was not found.';
    if (cause.status === 400 || cause.status === 422) return 'Provider rejected the model or request settings.';
  }
  return 'Provider request failed or returned an invalid response.';
}
