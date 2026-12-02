import { getDbPool } from "../db";
import type { UserPracticeContext } from "./types";

export async function getUserPracticeContext(
  userId?: string | null,
): Promise<UserPracticeContext> {
  if (!userId) {
    return {
      isPremium: true,
      isSandbox: false,
      dailyAnsweredCount: 0,
      dailyLimit: 0,
      totalAnswered: 0,
    };
  }

  const pool = getDbPool();
  const [userRes, countRes] = await Promise.all([
    pool.query(
      `SELECT "isSandbox" FROM public."user" WHERE "id" = $1 LIMIT 1`,
      [userId],
    ),
    pool.query(
      `SELECT
        COUNT(*) FILTER (
          WHERE "status" = 'ANSWERED'
            AND COALESCE("is_reveal_only", false) = false
            AND ("answered_at" AT TIME ZONE 'Asia/Jakarta')::date = (NOW() AT TIME ZONE 'Asia/Jakarta')::date
        )::int AS "dailyCount",
        COUNT(*) FILTER (
          WHERE "status" = 'ANSWERED'
            AND COALESCE("is_reveal_only", false) = false
        )::int AS "totalAnswered"
      FROM public."PracticeAttempt"
      WHERE "user_id" = $1`,
      [userId],
    ),
  ]);

  const user = userRes.rows[0] || {};

  const isSandbox = Boolean(user.isSandbox);
  const counts = countRes.rows[0] || {};

  return {
    isPremium: true,
    isSandbox,
    dailyAnsweredCount: Number(counts.dailyCount) || 0,
    dailyLimit: 0,
    totalAnswered: Number(counts.totalAnswered) || 0,
  };
}
