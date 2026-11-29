import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAppUser } from '@/lib/server-auth';
import { getDbPool } from '@/lib/db';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedAppUser(request);
  if (!user) return NextResponse.json({ message: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { ids?: unknown };
  const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === 'string').slice(0, 100) : null;
  await getDbPool().query(
    `UPDATE "UserNotification" SET "readAt"=CURRENT_TIMESTAMP WHERE "userId"=$1 AND "readAt" IS NULL AND ($2::text[] IS NULL OR id = ANY($2::text[]))`,
    [user.id, ids && ids.length ? ids : null]);
  return NextResponse.json({ ok: true });
}
