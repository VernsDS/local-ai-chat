import { createConversation, listConversations } from '@/lib/database/repository';
import { error, localRequest, parse } from '@/lib/security/http';
import { newChatSchema } from '@/lib/validation/schemas';

export const runtime = 'nodejs';
export function GET(request: Request) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (query.length > 200) return error('Search must have at most 200 characters.');
  return Response.json({ conversations: listConversations(query) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const input = await parse(request, newChatSchema);
  if (input instanceof Response) return input;
  return Response.json({ conversation: createConversation(input.model) }, { status: 201 });
}
