import { providerCredentials } from '@/lib/database/repository';
import { listModels, providerError } from '@/lib/ai/provider';
import { error, localRequest } from '@/lib/security/http';

export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  try {
    const credentials = providerCredentials();
    if (!credentials) return error('Configure a provider in Settings.');
    return Response.json({ models: await listModels(credentials.baseUrl, credentials.apiKey, request.signal) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (cause) { return error(providerError(cause), 502); }
}
