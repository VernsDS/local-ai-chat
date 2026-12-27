import { z } from 'zod';
import { deleteConversation, getConversation, renameConversation } from '@/lib/database/repository';
import { error, localRequest, parse } from '@/lib/security/http';
import { titleSchema } from '@/lib/validation/schemas';
import { activeChats } from '@/lib/ai/active';

export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return error('Invalid conversation ID.');
  const result = getConversation(id);
  return result ? Response.json(result, { headers: { 'Cache-Control': 'no-store' } }) : error('Conversation not found.', 404);
}

export async function PATCH(request: Request, context: Context) {
  const input = await parse(request, titleSchema);
  if (input instanceof Response) return input;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return error('Invalid conversation ID.');
  const conversation = renameConversation(id, input.title);
  return conversation ? Response.json({ conversation }) : error('Conversation not found.', 404);
}

export async function DELETE(request: Request, context: Context) {
  if (!localRequest(request)) return error('Local requests only.', 403);
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return error('Invalid conversation ID.');
  if (activeChats.has(id)) return error('Stop generation before deleting this conversation.', 409);
  return deleteConversation(id).changes ? new Response(null, { status: 204 }) : error('Conversation not found.', 404);
}
