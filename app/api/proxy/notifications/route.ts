import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAppUser } from '@/lib/server-auth';
import { getDbPool } from '@/lib/db';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedAppUser(request);
  if (!user) return NextResponse.json({ message: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
  try {
    const pool = getDbPool();
    const [items, unread] = await Promise.all([
      pool.query(`SELECT id,type,title,message,href,"readAt","createdAt" FROM "UserNotification" WHERE "userId"=$1 ORDER BY "createdAt" DESC,id LIMIT 50`, [user.id]),
      pool.query(`SELECT count(*)::int AS n FROM "UserNotification" WHERE "userId"=$1 AND "readAt" IS NULL`, [user.id]),
    ]);
    return NextResponse.json({ items: items.rows, unread: unread.rows[0]?.n ?? 0 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if ((error as { code?: string })?.code === '42P01') return NextResponse.json({ items: [], unread: 0 });
    console.error('GET /api/proxy/notifications error:', error);
    return NextResponse.json({ message: 'Notifikasi belum dapat dimuat.' }, { status: 500 });
  }
}
