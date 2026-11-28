import { NextResponse } from 'next/server';
import { getCommunityDestination } from '@/lib/server/community';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const destination = await getCommunityDestination();
    if (destination) return NextResponse.redirect(destination, { status: 307, headers: { 'Cache-Control': 'no-store' } });
  } catch { /* Keep database details private when the community link is unavailable. */ }
  return new NextResponse('Link Komunitas JITU belum tersedia. Silakan coba lagi sebentar atau hubungi admin.', {
    status: 503, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
