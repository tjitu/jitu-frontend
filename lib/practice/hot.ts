import { getDbPool } from "../db";
import type { PracticeQuestionSummary } from "./types";

export async function getHotQuestions(
  userId?: string | null,
  limit = 5,
): Promise<PracticeQuestionSummary[]> {
  const pool = getDbPool();
  const safeLimit = Math.max(1, Math.min(10, Math.floor(Number(limit) || 5)));
  const values: unknown[] = [];
  const exclusionClauses: string[] = [];

  if (userId) {
    values.push(userId);
    const uidParam = `$${values.length}`;
    exclusionClauses.push(
      `NOT EXISTS (SELECT 1 FROM public."PracticeAttempt" pat WHERE pat."question_id" = q."id" AND pat."user_id" = ${uidParam} AND pat."status" = 'ANSWERED' AND COALESCE(pat."is_reveal_only", false) = false)`,
    );
    exclusionClauses.push(
      `NOT EXISTS (SELECT 1 FROM public."UserAnswer" ua INNER JOIN public."TryOutAttempt" att ON att."id" = ua."tryout_attempt_id" WHERE ua."question_id" = q."id" AND att."userId" = ${uidParam})`,
    );
    exclusionClauses.push(
      `NOT EXISTS (SELECT 1 FROM public."DailyQuestionLog" dql WHERE dql."questionId" = q."id" AND dql."userId" = ${uidParam})`,
    );
  }

  values.push(safeLimit);
  const limitParam = `$${values.length}`;

  const query = `
    SELECT
      q."id",
      q."subtest",
      q."difficulty",
      q."type",
      q."points",
      q."pattern",
      q."batch",
      q."narration",
      q."content",
      q."imageUrl",
      COALESCE(t."title", t_direct."title") AS "topicTitle",
      s."title" AS "subtopicTitle",
      false AS "isPreviouslySkipped",
      (sol."id" IS NOT NULL) AS "hasSolution",
      CASE
        WHEN jsonb_typeof(sol."steps") = 'array' THEN jsonb_array_length(sol."steps")
        ELSE 0
      END AS "stepsCount"
    FROM public."Question" q
    INNER JOIN public."PracticeAssignment" pa ON pa."question_id" = q."id"
    LEFT JOIN public."Subtopic" s ON s."id" = q."subtopic_id"
    LEFT JOIN public."Topic" t ON t."id" = s."topicId"
    LEFT JOIN public."Topic" t_direct ON t_direct."id" = q."topic_id"
    LEFT JOIN public."Subtest" sub ON sub."id" = q."subtest_id"
    LEFT JOIN public."TryOut" tout ON tout."id" = q."tryoutId"
    LEFT JOIN public."TryOut" sub_tout ON sub_tout."id" = sub."try_out_id"
    LEFT JOIN public."QuestionSolution" sol ON sol."questionId" = q."id"
    WHERE COALESCE(q."status", 'DRAFT') = 'READY'
      AND COALESCE(q."target", 'FOR_PRACTICE') <> 'SOAL_ASLI'
      AND TRIM(COALESCE(q."content", '')) <> ''
      AND COALESCE(tout."status"::text, sub_tout."status"::text, '') NOT IN ('NOT_STARTED', 'IN_PROGRESS')
      ${exclusionClauses.length > 0 ? `AND ${exclusionClauses.join(" AND ")}` : ""}
    ORDER BY RANDOM()
    LIMIT ${limitParam}
  `;

  const { rows } = await pool.query(query, values);

  return rows.map((r) => ({
    id: String(r.id),
    subtest: String(r.subtest),
    difficulty: String(r.difficulty || "MEDIUM"),
    type: String(r.type || "MULTIPLE_CHOICE"),
    points: Number(r.points) || 1,
    topicTitle: r.topicTitle || null,
    subtopicTitle: r.subtopicTitle || null,
    pattern: r.pattern || null,
    batch: r.batch ? String(r.batch).trim() || null : null,
    narration: r.narration || null,
    content: String(r.content || ""),
    imageUrl: r.imageUrl || null,
    options: [],
    hasSolution: Boolean(r.hasSolution),
    stepsCount: Number(r.stepsCount) || 0,
    isPreviouslySkipped: false,
  }));
}
