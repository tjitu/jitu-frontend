import { getDbPool } from "../db";
import { getUserPracticeContext } from "./context";
import { expandSubtestAliases, mapSolutionRow } from "./helpers";
import type { PracticeHistoryItem } from "./types";

export async function getPracticeHistory(
  userId: string,
  params?: { subtest?: string; search?: string; attemptId?: string },
): Promise<{
  locked: boolean;
  isPremium: boolean;
  totalAnswered: number;
  items: PracticeHistoryItem[];
}> {
  const ctx = await getUserPracticeContext(userId);

  const pool = getDbPool();
  const values: unknown[] = [userId];
  const clauses: string[] = [
    `pat."user_id" = $1`,
    `pat."status" = 'ANSWERED'`,
    `COALESCE(pat."is_reveal_only", false) = false`,
    `pat."is_correct" IS NOT NULL`,
    `(pat."selected_option_id" IS NOT NULL OR NULLIF(BTRIM(pat."input_text"), '') IS NOT NULL)`,
  ];

  if (params?.attemptId) {
    values.push(params.attemptId);
    clauses.push(`pat."id" = $${values.length}`);
  }

  const subtestAliases = expandSubtestAliases(params?.subtest);
  if (subtestAliases.length > 0) {
    values.push(subtestAliases);
    clauses.push(`UPPER(q."subtest") = ANY($${values.length}::text[])`);
  }

  if (params?.search && params.search.trim()) {
    values.push(`%${params.search.trim()}%`);
    const p = `$${values.length}`;
    clauses.push(
      `(q."content" ILIKE ${p} OR COALESCE(q."narration", '') ILIKE ${p} OR COALESCE(t."title", t_direct."title", '') ILIKE ${p} OR COALESCE(s."title", '') ILIKE ${p})`,
    );
  }

  const query = `
    SELECT
      pat."id" AS "attemptId",
      pat."question_id" AS "questionId",
      pat."selected_option_id" AS "selectedOptionId",
      pat."input_text" AS "inputText",
      COALESCE(pat."is_correct", false) AS "isCorrect",
      pat."answered_at" AS "answeredAt",
      q."subtest",
      q."difficulty",
      q."type",
      q."points",
      q."narration",
      q."content",
      q."imageUrl",
      q."correct_answer_short_answer" AS "correctAnswerShort",
      COALESCE(t."title", t_direct."title") AS "topicTitle",
      s."title" AS "subtopicTitle",
      sol."id" AS "solutionId",
      sol."steps" AS "solutionSteps",
      sol."staticContent" AS "solutionStaticContent",
      sol."quickTrick" AS "solutionQuickTrick",
      sol."keyFormula" AS "solutionKeyFormula",
      sol."defaultView" AS "solutionDefaultView",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', opt."id",
              'content', opt."content",
              'order', opt."order",
              'isCorrect', opt."is_correct"
            ) ORDER BY opt."order" ASC
          )
          FROM public."QuestionItem" opt
          WHERE opt."question_id" = q."id"
        ),
        '[]'::json
      ) AS "options"
    FROM public."PracticeAttempt" pat
    JOIN public."Question" q ON q."id" = pat."question_id"
    LEFT JOIN public."Subtopic" s ON s."id" = q."subtopic_id"
    LEFT JOIN public."Topic" t ON t."id" = s."topicId"
    LEFT JOIN public."Topic" t_direct ON t_direct."id" = q."topic_id"
    LEFT JOIN public."QuestionSolution" sol ON sol."questionId" = q."id"
    WHERE ${clauses.join(" AND ")}
    ORDER BY pat."answered_at" DESC NULLS LAST, pat."updated_at" DESC
    LIMIT ${params?.attemptId ? 1 : 200}
  `;

  const { rows } = await pool.query(query, values);

  const items: PracticeHistoryItem[] = rows.map((r) => {
    const opts: PracticeHistoryItem["options"] = Array.isArray(r.options)
      ? r.options
      : [];
    const correctOpt = opts.find((o) => Boolean(o.isCorrect));
    const isShort = r.type === "SHORT_ANSWER" || r.type === "ISIAN_SINGKAT";
    return {
      attemptId: String(r.attemptId),
      questionId: String(r.questionId),
      subtest: String(r.subtest),
      difficulty: String(r.difficulty || "MEDIUM"),
      type: String(r.type || "MULTIPLE_CHOICE"),
      points: Number(r.points) || 1,
      topicTitle: r.topicTitle || null,
      subtopicTitle: r.subtopicTitle || null,
      narration: r.narration || null,
      content: String(r.content || ""),
      imageUrl: r.imageUrl || null,
      options: opts,
      selectedOptionId: r.selectedOptionId || null,
      inputText: r.inputText || null,
      correctOptionId: correctOpt ? String(correctOpt.id) : null,
      correctAnswerText: isShort
        ? r.correctAnswerShort || null
        : correctOpt
          ? String(correctOpt.content)
          : null,
      isCorrect: Boolean(r.isCorrect),
      answeredAt: r.answeredAt
        ? new Date(r.answeredAt).toISOString()
        : new Date().toISOString(),
      solution: mapSolutionRow(r),
    };
  });

  return {
    locked: false,
    isPremium: true,
    totalAnswered: ctx.totalAnswered,
    items,
  };
}
