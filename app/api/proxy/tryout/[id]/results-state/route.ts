import { NextRequest, NextResponse } from 'next/server';
import { growthAccess, growthErrorResponse } from '@/lib/server/growth-access';
import { growthQuery } from '@/lib/server/growth-registration';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Own result, entitlement and prize state. Other users' e-wallet data is never returned. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { user, pool } = await growthAccess(request, id);
    const rows = await growthQuery<{ state: { lifecycle?: Record<string, any> } & Record<string, unknown> }>(pool, `
      SELECT jsonb_build_object(
        'lifecycle', lifecycle_state($1),
        'registrationMethod', (SELECT method FROM "TryoutRegistration" WHERE "tryoutId"=$1 AND "userId"=$2),
        'discussionAccess', lifecycle_discussion_access($1,$2),
        'me', (SELECT jsonb_build_object('rank', r.rank, 'score', r.score, 'total', (SELECT count(*) FROM lifecycle_ranking($1)))
               FROM lifecycle_ranking($1) r WHERE r.user_id=$2 AND lifecycle_discussion_access($1,$2)),
        'prize', CASE WHEN lifecycle_discussion_access($1,$2) THEN prize_claim_state($1,$2) ELSE NULL END) AS state`, [id, user.id]);
    const state = rows[0].state;
    const lc = state.lifecycle ?? {};
    return NextResponse.json({ ...state, lifecycle: {
      resultsAvailable: lc.resultsAvailable, resultReleaseAt: lc.resultReleaseAt, fullyFree: lc.fullyFree,
      prize: { enabled: lc.prize?.enabled, winnerCount: lc.prize?.winnerCount, type: lc.prize?.type },
    } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return growthErrorResponse(error); }
}
