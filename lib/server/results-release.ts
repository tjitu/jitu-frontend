import 'server-only';
import type { Pool } from 'pg';

type Db = Pick<Pool, 'query'>;
type DateLike = Date | string | null | undefined;

/** Results release at the exam end. Coin entitlements are checked separately. */
export async function loadResultsReleaseDates(_db: Db, rows: Array<{ id: string; scheduledEnd?: DateLike }>) {
  return new Map(rows.map(row => [String(row.id), row.scheduledEnd ?? null]));
}

export async function loadResultsReleaseDate(db: Db, id: string, scheduledEnd: DateLike) {
  return (await loadResultsReleaseDates(db, [{ id, scheduledEnd }])).get(id) ?? null;
}
