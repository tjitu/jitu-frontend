import { getDbPool } from "../db";
import { getUserPracticeContext } from "./context";
import { expandSubtestAliases } from "./helpers";
import { verifySandboxPreviewToken } from "./sandbox";
import type { PracticeFeedResult, PracticeQuestionSummary } from "./types";

export async function getPracticeQuestions(params: {
  subtest?: string;
  difficulty?: string;
  batch?: string;
  search?: string;
  userId?: string | null;
  target?: string;
  questionId?: string | null;
  sandboxToken?: string | null;
  random?: boolean;
  limit?: number;
}): Promise<PracticeFeedResult> {
  const pool = getDbPool();
  const ctx = await getUserPracticeContext(params.userId);
  const isSandboxTarget =
    String(params.target || "")
      .toUpperCase()
      .trim() === "SANDBOX";

  const tokenCheck = isSandboxTarget
    ? await verifySandboxPreviewToken(params.sandboxToken)
    : { valid: false, questionId: null };
  const sandboxAuthorized = isSandboxTarget
    ? ctx.isSandbox || tokenCheck.valid
    : true;

  if (isSandboxTarget && !sandboxAuthorized) {
    return {
      questions: [],
      sandboxAuthorized: false,
      ...ctx,
    };
  }

  const values: unknown[] = [];
  const clauses: string[] = [];

  const focusQuestionId =
    String(
      params.questionId || (isSandboxTarget ? tokenCheck.questionId : "") || "",
    ).trim() || null;
  let focusParamRef: string | null = null;

  if (isSandboxTarget) {
    clauses.push(`COALESCE(q."status", 'DRAFT') = 'QC_SANDBOX'`);
  } else {
    clauses.push(
      `COALESCE(tout."status"::text, sub_tout."status"::text, '') NOT IN ('NOT_STARTED', 'IN_PROGRESS')`,
    );
    clauses.push(`COALESCE(q."status", 'DRAFT') = 'READY'`);
    clauses.push(`COALESCE(q."target", 'FOR_PRACTICE') <> 'SOAL_ASLI'`);
    clauses.push(`pa."id" IS NOT NULL`);
    if (focusQuestionId) {
      values.push(focusQuestionId);
      focusParamRef = `$${values.length}`;
    }
  }

  // Exclude already ANSWERED questions in regular practice (never in Sandbox preview)
  let attemptJoin = "";
  if (!isSandboxTarget && params.userId) {
    values.push(params.userId);
    const uidParam = `$${values.length}`;
    attemptJoin = `LEFT JOIN public."PracticeAttempt" pat ON pat."question_id" = q."id" AND pat."user_id" = ${uidParam}`;
    clauses.push(
      `(COALESCE(pat."status", '') <> 'ANSWERED' OR COALESCE(pat."is_reveal_only", false) = true)`,
    );
  }

  const subtestAliases = expandSubtestAliases(params.subtest);
  if (subtestAliases.length > 0) {
    values.push(subtestAliases);
    clauses.push(`UPPER(q."subtest") = ANY($${values.length}::text[])`);
  }

  if (params.difficulty && params.difficulty !== "ALL") {
    values.push(params.difficulty.toUpperCase().trim());
    clauses.push(`UPPER(q."difficulty") = $${values.length}`);
  }

  if (params.batch && params.batch !== "ALL") {
    const cleanBatch = params.batch.trim();
    if (cleanBatch === "__NONE__") {
      clauses.push(`(q."batch" IS NULL OR TRIM(q."batch") = '')`);
    } else if (cleanBatch) {
      values.push(cleanBatch);
      clauses.push(`TRIM(COALESCE(q."batch", '')) = $${values.length}`);
    }
  }

  if (params.search && params.search.trim()) {
    values.push(`%${params.search.trim()}%`);
    const p = `$${values.length}`;
    clauses.push(
      `(q."content" ILIKE ${p} OR COALESCE(q."narration", '') ILIKE ${p} OR COALESCE(t."title", t_direct."title", '') ILIKE ${p} OR COALESCE(s."title", '') ILIKE ${p})`,
    );
  }

  let orderBy = "";
  if (isSandboxTarget) {
    if (focusQuestionId) {
      values.push(focusQuestionId);
      orderBy = `CASE WHEN q."id" = $${values.length} THEN 0 ELSE 1 END ASC, COALESCE(q."updatedAt", q."createdAt") DESC`;
    } else {
      orderBy = `COALESCE(q."updatedAt", q."createdAt") DESC`;
    }
  } else if (focusQuestionId && focusParamRef) {
    orderBy = `CASE WHEN q."id" = ${focusParamRef} THEN 0 ELSE 1 END ASC, ${
      params.userId
        ? `CASE WHEN pat."status" = 'SKIPPED' THEN 1 ELSE 0 END ASC, pat."updated_at" ASC NULLS FIRST, COALESCE(pa."sort_order", 0) ASC, pa."assigned_at" DESC NULLS LAST, q."createdAt" DESC`
        : `COALESCE(pa."sort_order", 0) ASC, pa."assigned_at" DESC NULLS LAST, q."createdAt" DESC`
    }`;
  } else if (params.random) {
    orderBy = `RANDOM()`;
  } else {
    orderBy = params.userId
      ? `CASE WHEN pat."status" = 'SKIPPED' THEN 1 ELSE 0 END ASC, pat."updated_at" ASC NULLS FIRST, COALESCE(pa."sort_order", 0) ASC, pa."assigned_at" DESC NULLS LAST, q."createdAt" DESC`
      : `COALESCE(pa."sort_order", 0) ASC, pa."assigned_at" DESC NULLS LAST, q."createdAt" DESC`;
  }

  const safeLimit =
    typeof params.limit === "number" &&
    Number.isFinite(params.limit) &&
    params.limit > 0
      ? Math.min(200, Math.floor(params.limit))
      : 200;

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
      ${attemptJoin ? `(pat."status" = 'SKIPPED')` : `false`} AS "isPreviouslySkipped",
      (sol."id" IS NOT NULL) AS "hasSolution",
      CASE
        WHEN jsonb_typeof(sol."steps") = 'array' THEN jsonb_array_length(sol."steps")
        ELSE 0
      END AS "stepsCount",
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', opt."id",
              'content', opt."content",
              'order', opt."order"
            ) ORDER BY opt."order" ASC
          )
          FROM public."QuestionItem" opt
          WHERE opt."question_id" = q."id"
        ),
        '[]'::json
      ) AS "options"
    FROM public."Question" q
    LEFT JOIN public."PracticeAssignment" pa ON pa."question_id" = q."id"
    LEFT JOIN public."Subtopic" s ON s."id" = q."subtopic_id"
    LEFT JOIN public."Topic" t ON t."id" = s."topicId"
    LEFT JOIN public."Topic" t_direct ON t_direct."id" = q."topic_id"
    LEFT JOIN public."Subtest" sub ON sub."id" = q."subtest_id"
    LEFT JOIN public."TryOut" tout ON tout."id" = q."tryoutId"
    LEFT JOIN public."TryOut" sub_tout ON sub_tout."id" = sub."try_out_id"
    LEFT JOIN public."QuestionSolution" sol ON sol."questionId" = q."id"
    ${attemptJoin}
    WHERE ${clauses.join(" AND ")}
    ORDER BY ${orderBy}
    LIMIT ${safeLimit}
  `;

  const [feedRes, batchRes] = await Promise.all([
    pool.query(query, values),
    isSandboxTarget
      ? pool
          .query(
            `SELECT DISTINCT TRIM(q."batch") AS "batch"
         FROM public."Question" q
         WHERE COALESCE(q."status", 'DRAFT') = 'QC_SANDBOX'
           AND q."batch" IS NOT NULL
           AND TRIM(q."batch") <> ''
         ORDER BY 1 ASC`,
          )
          .catch(() => ({ rows: [] }))
      : Promise.resolve(undefined),
  ]);
  const availableBatches = batchRes?.rows
    .map((row) => String(row.batch || "").trim())
    .filter(Boolean);

  const questions: PracticeQuestionSummary[] = feedRes.rows.map((r) => ({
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
    options: Array.isArray(r.options) ? r.options : [],
    hasSolution: Boolean(r.hasSolution),
    stepsCount: Number(r.stepsCount) || 0,
    isPreviouslySkipped: Boolean(r.isPreviouslySkipped),
  }));

  return {
    questions,
    ...(isSandboxTarget ? { sandboxAuthorized: true, availableBatches } : {}),
    ...ctx,
  };
}
