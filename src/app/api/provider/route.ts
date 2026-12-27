import { getPreferences, getProvider, saveProvider } from '@/lib/database/repository';
import { error, localRequest, parse } from '@/lib/security/http';
import { defaultUrl, providerSchema } from '@/lib/validation/schemas';

export const runtime = 'nodejs';

export function GET(request: Request) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  const provider = getProvider();
  return Response.json({ configured: Boolean(provider), baseUrl: provider?.baseUrl ?? defaultUrl,
    defaultModel: provider?.defaultModel ?? '', ...getPreferences() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const input = await parse(request, providerSchema);
  if (input instanceof Response) return input;
  if (!input.apiKey && !getProvider()) return error('Enter an API key.');
  if (!input.apiKey && getProvider()?.baseUrl !== input.baseUrl) return error('Enter an API key for the new URL.');
  try { saveProvider(input); } catch { return error('Could not save provider settings. Check APP_SECRET and the local database.', 500); }
  return GET(request);
}
