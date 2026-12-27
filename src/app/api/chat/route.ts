import { completionText, createClient, openCompletion, providerError } from '@/lib/ai/provider';
import { getPreferences, prepareTurn, providerCredentials, saveAnswer } from '@/lib/database/repository';
import { error, parse } from '@/lib/security/http';
import { chatSchema } from '@/lib/validation/schemas';
import { activeChats } from '@/lib/ai/active';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const input = await parse(request, chatSchema);
  if (input instanceof Response) return input;
  const id = input.conversationId;
  if (activeChats.has(id)) return error('This conversation is already generating.', 409);
  activeChats.add(id);
  const cancellation = new AbortController();
  const clientSignal = AbortSignal.any([request.signal, cancellation.signal]);
  const signal = AbortSignal.any([clientSignal, AbortSignal.timeout(120000)]);
  let streaming = false;
  try {
    const credentials = providerCredentials();
    if (!credentials) return error('Configure a provider in Settings.');
    const client = createClient(credentials.baseUrl, credentials.apiKey);
    const turn = prepareTurn(input);
    if (!turn) return error('Conversation or user message not found.', 404);
    const { temperature, maxTokens } = getPreferences();
    const events = await openCompletion(client, { model: input.model, messages: turn.context, temperature, max_tokens: maxTokens, stream: true }, signal);
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let full = '';
        const emit = (event: object) => { if (!clientSignal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); };
        try {
          for await (const text of completionText(events)) {
            full += text;
            if (full.length > 2_000_000) throw new Error('Response exceeds limit');
            emit({ text });
          }
          if (!full) throw new Error('Empty stream');
          saveAnswer(id, full, turn.time);
          emit({ done: true });
        } catch (cause) {
          if (clientSignal.aborted && full) {
            try { saveAnswer(id, full, turn.time); } catch { console.error('Could not save interrupted response.'); }
          }
          emit({ error: providerError(cause) });
        } finally {
          activeChats.delete(id);
          if (!cancellation.signal.aborted) controller.close();
        }
      },
      cancel() { cancellation.abort(); },
    });
    streaming = true;
    return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } });
  } catch (cause) {
    return error(providerError(cause), 502);
  } finally {
    if (!streaming) activeChats.delete(id);
  }
}
