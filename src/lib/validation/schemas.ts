import { z } from 'zod';

export const defaultUrl = 'https://ai.fahridev.my.id/v1';
export const preferences = z.object({
  systemPrompt: z.string().max(16000).default(''),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().int().min(1).max(200000).default(4096),
  theme: z.enum(['dark', 'light', 'system']).default('dark'),
});
export const modelId = z.string().trim().min(1).max(256);
function allowedProvider(url: string) {
  const parsed = URL.parse(url);
  if (!parsed) return false;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  const approved = [defaultUrl, ...(process.env.ALLOWED_PROVIDER_URLS ?? '').split(',').map(value => value.trim().replace(/\/+$/, ''))];
  return approved.includes(url) && !parsed.username && !parsed.password && !parsed.search && !parsed.hash
    && (parsed.protocol === 'https:' || (local && parsed.protocol === 'http:'));
}
export const providerSchema = preferences.extend({
  baseUrl: z.url().transform(url => url.replace(/\/+$/, ''))
    .refine(allowedProvider, 'Use the official URL or an administrator-approved API base URL.'),
  apiKey: z.string().trim().max(4096).default(''),
  defaultModel: modelId,
});
export const titleSchema = z.object({ title: z.string().trim().min(1).max(120) });
export const newChatSchema = z.object({ model: modelId });
const content = z.string().trim().min(1).max(64000);
export const chatSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('send'), conversationId: z.uuid(), model: modelId, content }),
  z.object({ action: z.literal('edit'), conversationId: z.uuid(), model: modelId, messageId: z.uuid(), content }),
  z.object({ action: z.literal('retry'), conversationId: z.uuid(), model: modelId }),
]);
