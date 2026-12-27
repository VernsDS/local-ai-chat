import type { z } from 'zod';

export function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function localRequest(request: Request) {
  const host = request.headers.get('host') ?? '';
  const origin = request.headers.get('origin');
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}`)
    && request.headers.get('sec-fetch-site') !== 'cross-site';
}

export async function parse<T>(request: Request, schema: z.ZodType<T>) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return error('Expected JSON.', 415);
  const text = await request.text();
  if (text.length > 150000) return error('Request too large.', 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return error('Invalid JSON.'); }
  const result = schema.safeParse(body);
  return result.success ? result.data : error(result.error.issues[0]?.message ?? 'Invalid request.');
}
