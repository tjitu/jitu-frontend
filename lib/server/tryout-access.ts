import 'server-only';
import type { Pool } from 'pg';

export interface TryoutAccess {
  registrationOpen: boolean;
  fullyFree: boolean;
  hasResultAccess: boolean;
}

/** Shared entitlement and registration state for cards, details and result endpoints. */
export async function loadTryoutAccess(db: Pick<Pool, 'query'>, ids: string[], userId?: string) {
  const access = new Map<string, TryoutAccess>();
  if (!ids.length) return access;
  const { rows } = await db.query<TryoutAccess & { id: string }>(
    `SELECT t.id, (s.state->>'registrationOpen')::boolean AS "registrationOpen",
       (s.state->>'fullyFree')::boolean AS "fullyFree",
       lifecycle_result_access(t.id,$2) AS "hasResultAccess"
     FROM "TryOut" t CROSS JOIN LATERAL (SELECT lifecycle_state(t.id) AS state) s
     WHERE t.id = ANY($1::text[])`, [ids, userId ?? null],
  );
  for (const row of rows) access.set(row.id, row);
  return access;
}
