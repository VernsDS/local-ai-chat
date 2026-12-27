import { expect, it } from 'vitest';
import { readTurn } from './client';

it('decodes stream events split across bytes and lines', async () => {
  const bytes = new TextEncoder().encode('{"text":"é"}\n{"done":true}\n');
  const stream = new ReadableStream({ start(controller) {
    for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  } });
  const chunks: string[] = [];
  await readTurn(new Response(stream), text => chunks.push(text));
  expect(chunks).toEqual(['é']);
});

it('reports an interrupted browser stream', async () => {
  await expect(readTurn(new Response('{"text":"partial"}\n'), () => {})).rejects.toThrow('Generation ended unexpectedly');
});
