import 'server-only';
import type { Pool } from 'pg';

type Db = Pick<Pool, 'query'>;
type DateLike = Date | string | null | undefined;

/**
 * Effective "results released at" date per tryout, as a drop-in for scheduledEnd in score-visibility checks.
 * Managed lifecycle tryouts: epoch once an administrator published results, otherwise null (hidden).
 * Legacy tryouts keep their scheduledEnd. Falls back to legacy when lifecycle tables are unavailable.
 */
export async function loadResultsReleaseDates(db: Db, rows: Array<{ id: string; scheduledEnd?: DateLike }>) {
  const out = new Map<string, DateLike>();
  for (const row of rows) out.set(String(row.id), row.scheduledEnd ?? null);
  const ids = Array.from(out.keys());
  if (!ids.length) return out;
  try {
    const { rows: states } = await db.query<{ id: string; managed: boolean; published: boolean }>(
      `SELECT t.id, COALESCE(l.managed,false) AS managed, (l."resultsPublishedAt" IS NOT NULL) AS published
       FROM "TryOut" t LEFT JOIN "TryoutLifecycle" l ON l."tryoutId"=t.id WHERE t.id = ANY($1::text[])`,
      [ids],
    );
    for (const state of states) if (state.managed) out.set(state.id, state.published ? new Date(0) : null);
  } catch (error) {
    if ((error as { code?: string })?.code !== '42P01') throw error;
  }
  return out;
}

export async function loadResultsReleaseDate(db: Db, id: string, scheduledEnd: DateLike) {
  return (await loadResultsReleaseDates(db, [{ id, scheduledEnd }])).get(id) ?? null;
}
