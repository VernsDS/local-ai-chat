import { afterEach, describe, expect, it, vi } from 'vitest';
import { providerSchema } from './schemas';
describe('provider validation', () => { it('rejects insecure remote URLs', () => { expect(providerSchema.safeParse({ baseUrl: 'http://example.com/v1', apiKey: 'key', defaultModel: 'model' }).success).toBe(false); }); it('accepts the verified Fahriapiai URL', () => { expect(providerSchema.safeParse({ baseUrl: 'https://ai.fahridev.my.id/v1', apiKey: 'key', defaultModel: 'model' }).success).toBe(true); }); });
afterEach(() => vi.unstubAllEnvs());

it('requires exact approval for an alternate provider API', () => {
  vi.stubEnv('ALLOWED_PROVIDER_URLS', 'https://example.com/v1');
  const parse = (baseUrl: string) => providerSchema.safeParse({ baseUrl, defaultModel: 'model' }).success;
  expect(parse('https://example.com/v1/')).toBe(true);
  expect(parse('https://example.com/other')).toBe(false);
  expect(parse('http://127.0.0.1/v1')).toBe(false);
  expect(parse('invalid')).toBe(false);
});
