import { GET } from '../../models/route';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const response = await GET(request);
  if (!response.ok) return response;
  const { models } = await response.json() as { models: string[] };
  return Response.json({ ok: true, models });
}
