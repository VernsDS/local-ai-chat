import { EventSourceParserStream } from 'eventsource-parser/stream';
import { expect, it } from 'vitest';
import { completionText } from './provider';

function events(body: string) {
  return new Blob([body]).stream().pipeThrough(new TextDecoderStream()).pipeThrough(new EventSourceParserStream());
}

it('accepts the documented SSE deltas and completion marker', async () => {
  const stream = events('data: {"choices":[\n' + 'data: {"delta":{"content":"Hello"}}]}\n\n' + 'data: [DONE]\n\n');
  await expect(Array.fromAsync(completionText(stream))).resolves.toEqual(['Hello']);
});

it('rejects a truncated provider stream', async () => {
  const stream = events('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n');
  await expect(Array.fromAsync(completionText(stream))).rejects.toThrow('before [DONE]');
});

it('rejects malformed provider chunks', async () => {
  const stream = events('data: {"choices":[{"delta":{"content":123}}]}\n\ndata: [DONE]\n\n');
  await expect(Array.fromAsync(completionText(stream))).rejects.toThrow();
});
