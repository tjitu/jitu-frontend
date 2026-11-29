import { NextRequest, NextResponse } from 'next/server';
import { growthAccess, growthErrorResponse } from '@/lib/server/growth-access';
import { growthQuery, GrowthError } from '@/lib/server/growth-registration';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PROVIDERS = new Set(['GOPAY', 'OVO', 'DANA']);
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { user, pool } = await growthAccess(request, id);
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (!body || !PROVIDERS.has(String(body.provider)) || typeof body.accountNumber !== 'string' || typeof body.accountHolderName !== 'string'
      || typeof body.requestKey !== 'string') throw new GrowthError(400, 'GROWTH_REQUIREMENTS', 'Data klaim tidak valid.');
    // The amount and rank are never accepted from the client: they come from the finalized ranking.
    const input = { provider: body.provider, accountNumber: body.accountNumber.slice(0, 20), accountHolderName: body.accountHolderName.slice(0, 100),
      requestKey: body.requestKey, version: typeof body.version === 'number' ? body.version : undefined };
    const rows = await growthQuery<{ claim: unknown }>(pool, 'SELECT prize_claim_submit($1,$2,$3::jsonb) AS claim', [id, user.id, JSON.stringify(input)]);
    return NextResponse.json(rows[0].claim, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return growthErrorResponse(error); }
}
