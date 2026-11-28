import 'server-only';
import { getDbPool } from '@/lib/db';

export async function getCommunityDestination(): Promise<string | null> {
  const { rows } = await getDbPool().query<{ url: string | null }>('SELECT growth_community_url() AS url');
  const value = rows[0]?.url;
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}
