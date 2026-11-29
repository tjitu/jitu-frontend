import { NextRequest, NextResponse } from 'next/server';
import { growthAccess, growthErrorResponse } from '@/lib/server/growth-access';
import { growthQuery } from '@/lib/server/growth-registration';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { user, pool } = await growthAccess(request, id);
    const body = await request.json().catch(() => ({}));
    await growthQuery(pool, 'SELECT growth_client_event($1,$2,$3::jsonb)', [id, user.id, JSON.stringify(body)]);
    return NextResponse.json({ ok: true });
  } catch (error) { return growthErrorResponse(error); }
}
