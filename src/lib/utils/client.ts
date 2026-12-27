export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...init });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.error === 'string' ? body.error : 'Local request failed.');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export function json(method: string, data: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
}

export async function readTurn(response: Response, onText: (text: string) => void) {
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(typeof data?.error === 'string' ? data.error : 'Could not start generation.');
  }
  const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) throw new Error('No response stream received.');
  let pending = '';
  let complete = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      pending += value;
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) {
        const event = JSON.parse(line) as { text?: string; error?: string; done?: boolean };
        if (event.error) throw new Error(event.error);
        if (event.done) complete = true;
        if (typeof event.text === 'string') onText(event.text);
      }
    }
    if (!complete || pending) throw new Error('Generation ended unexpectedly. Retry the last message.');
  } finally { await reader.cancel().catch(() => undefined); reader.releaseLock(); }
}
