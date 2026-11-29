import { NextRequest, NextResponse } from 'next/server';
import { growthAccess, growthErrorResponse } from '@/lib/server/growth-access';
import { growthQuery } from '@/lib/server/growth-registration';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { user, pool } = await growthAccess(request, id);
    const body = await request.json().catch(() => ({}));
    const price = body.expectedSolutionPrice;
    if (price !== undefined && (!Number.isInteger(price) || price < 0)) {
      return NextResponse.json({ message: 'Biaya pembahasan tidak valid.' }, { status: 400 });
    }
    const [row] = await growthQuery<{ result: Record<string, unknown> }>(pool,
      'SELECT lifecycle_unlock_solution($1,$2,$3::integer) AS result', [id, user.id, price ?? null]);
    return NextResponse.json(row.result);
  } catch (error) { return growthErrorResponse(error); }
}
