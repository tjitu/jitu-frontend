import { randomUUID } from "crypto";
import { getDbPool } from "../db";
import { getUserPracticeContext } from "./context";
import { mapSolutionRow, normalizeAnswerText } from "./helpers";
import type { PracticeEvaluationResult } from "./types";

export async function skipPracticeQuestion(
  userId: string,
  questionId: string,
): Promise<{ skipped: boolean; questionId: string }> {
  const pool = getDbPool();
  await pool.query(
    `INSERT INTO public."PracticeAttempt" ("id", "user_id", "question_id", "status", "updated_at")
     VALUES ($1, $2, $3, 'SKIPPED', CURRENT_TIMESTAMP)
     ON CONFLICT ("user_id", "question_id")
     DO UPDATE SET
       "status" = 'SKIPPED',
       "is_reveal_only" = false,
       "is_correct" = NULL,
       "selected_option_id" = NULL,
       "input_text" = NULL,
       "answered_at" = NULL,
       "updated_at" = CURRENT_TIMESTAMP
     WHERE public."PracticeAttempt"."status" <> 'ANSWERED'
       OR COALESCE(public."PracticeAttempt"."is_reveal_only", false) = true`,
    [randomUUID(), userId, questionId],
  );
  return { skipped: true, questionId };
}

export async function updateUserStreakForPractice(
  pool: ReturnType<typeof getDbPool>,
  userId: string,
): Promise<void> {
  try {
    const userRes = await pool.query(
      `SELECT "currentStreak", "lastDailyDate" FROM public."user" WHERE id = $1`,
      [userId],
    );
    const user = userRes.rows[0];
    if (!user) return;

    const now = new Date();
    // WIB Date calculation (UTC+7)
    const toWibDate = (d: Date) => {
      const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
      return wib.toISOString().slice(0, 10);
    };

    const todayStr = toWibDate(now);
    const lastDate = user.lastDailyDate;
    const lastDateStr = lastDate ? toWibDate(new Date(lastDate)) : null;

    // Already recorded activity today -> maintain current streak
    if (lastDateStr === todayStr) return;

    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayStr = toWibDate(yesterday);

    let newStreak = 1;
    if (lastDateStr === yesterdayStr) {
      newStreak = (Number(user.currentStreak) || 0) + 1;
    }

    await pool.query(
      `UPDATE public."user" SET "currentStreak" = $1, "lastDailyDate" = CURRENT_TIMESTAMP, "updatedAt" = NOW() WHERE id = $2`,
      [newStreak, userId],
    );
  } catch (err) {
    console.warn("Failed to update streak in practice:", err);
  }
}

export async function evaluatePracticeAnswer(
  questionId: string,
  selectedOptionId: string | null,
  options?: {
    userId?: string | null;
    inputText?: string | null;
    revealOnly?: boolean;
    sandbox?: boolean;
    sandboxTokenValid?: boolean;
  },
): Promise<PracticeEvaluationResult> {
  const pool = getDbPool();
  const userId = options?.userId || null;
  const inputText = options?.inputText
    ? String(options.inputText).trim()
    : null;
  const revealOnly = Boolean(options?.revealOnly);

  const ctx = await getUserPracticeContext(userId);

  const [qRes, optRes] = await Promise.all([
    pool.query(
      `SELECT
        q."id", q."type", COALESCE(q."status", 'DRAFT') AS "status", q."correct_answer_short_answer" AS "correctAnswerShort",
        sol."id" AS "solutionId", sol."steps" AS "solutionSteps",
        sol."staticContent" AS "solutionStaticContent", sol."quickTrick" AS "solutionQuickTrick",
        sol."keyFormula" AS "solutionKeyFormula", sol."defaultView" AS "solutionDefaultView"
      FROM public."Question" q
      LEFT JOIN public."QuestionSolution" sol ON sol."questionId" = q."id"
      LEFT JOIN public."Subtest" sub ON sub."id" = q."subtest_id"
      LEFT JOIN public."TryOut" tout ON tout."id" = q."tryoutId"
      LEFT JOIN public."TryOut" sub_tout ON sub_tout."id" = sub."try_out_id"
      WHERE q."id" = $1 AND (
        ($2::boolean AND $3::boolean AND COALESCE(q."status", 'DRAFT') = 'QC_SANDBOX')
        OR
        (NOT $2::boolean AND COALESCE(q."status", 'DRAFT') = 'READY'
         AND COALESCE(q."target", 'FOR_PRACTICE') <> 'SOAL_ASLI'
         AND COALESCE(tout."status"::text, sub_tout."status"::text, '') NOT IN ('NOT_STARTED', 'IN_PROGRESS')
         AND EXISTS (SELECT 1 FROM public."PracticeAssignment" pa WHERE pa."question_id" = q."id"))
      )
      LIMIT 1`,
      [
        questionId,
        Boolean(options?.sandbox),
        ctx.isSandbox || Boolean(options?.sandboxTokenValid),
      ],
    ),
    pool.query(
      `SELECT "id", "content", "is_correct" AS "isCorrect", "order"
       FROM public."QuestionItem"
       WHERE "question_id" = $1
       ORDER BY "order" ASC`,
      [questionId],
    ),
  ]);

  const q = qRes.rows[0];
  if (!q) {
    return {
      notFound: true,
      limitReached: false,
      answerRequired: false,
      isCorrect: false,
      correctOptionId: null,
      correctAnswerText: null,
      solution: null,
      dailyAnsweredCount: ctx.dailyAnsweredCount,
      dailyLimit: ctx.dailyLimit,
      isPremium: ctx.isPremium,
      totalAnswered: ctx.totalAnswered,
    };
  }

  const isSandboxEvaluation =
    Boolean(options?.sandbox) &&
    String(q.status || "DRAFT").toUpperCase() === "QC_SANDBOX" &&
    (ctx.isSandbox || Boolean(options?.sandboxTokenValid));

  const isShort = q.type === "SHORT_ANSWER" || q.type === "ISIAN_SINGKAT";
  const correctOpt = optRes.rows.find((o) => Boolean(o.isCorrect));
  const correctOptionId = correctOpt ? String(correctOpt.id) : null;
  const correctAnswerText = isShort
    ? q.correctAnswerShort
      ? String(q.correctAnswerShort)
      : null
    : correctOpt
      ? String(correctOpt.content)
      : null;

  const answerRequired =
    !revealOnly && (isShort ? !inputText : !selectedOptionId);
  if (answerRequired) {
    return {
      limitReached: false,
      answerRequired: true,
      isCorrect: false,
      correctOptionId: null,
      correctAnswerText: null,
      solution: null,
      dailyAnsweredCount: ctx.dailyAnsweredCount,
      dailyLimit: ctx.dailyLimit,
      isPremium: ctx.isPremium,
      totalAnswered: ctx.totalAnswered,
    };
  }

  let isCorrect = false;
  if (!revealOnly) {
    if (isShort) {
      isCorrect =
        Boolean(inputText) &&
        Boolean(q.correctAnswerShort) &&
        normalizeAnswerText(inputText) ===
          normalizeAnswerText(q.correctAnswerShort);
    } else if (selectedOptionId && correctOptionId) {
      isCorrect = String(selectedOptionId) === correctOptionId;
    }
  }

  // Reveal-only requests can show the solution but must not create an answered attempt.
  if (!revealOnly && !isSandboxEvaluation && userId) {
    await pool.query(
      `INSERT INTO public."PracticeAttempt" (
        "id", "user_id", "question_id", "status", "selected_option_id", "input_text",
        "is_correct", "is_reveal_only", "answered_at", "updated_at"
      )
      VALUES ($1, $2, $3, 'ANSWERED', $4, $5, $6, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("user_id", "question_id")
      DO UPDATE SET
        "status" = 'ANSWERED',
        "selected_option_id" = COALESCE(EXCLUDED."selected_option_id", public."PracticeAttempt"."selected_option_id"),
        "input_text" = COALESCE(EXCLUDED."input_text", public."PracticeAttempt"."input_text"),
        "is_correct" = EXCLUDED."is_correct",
        "is_reveal_only" = false,
        "answered_at" = EXCLUDED."answered_at",
        "updated_at" = CURRENT_TIMESTAMP`,
      [
        randomUUID(),
        userId,
        questionId,
        selectedOptionId || null,
        inputText || null,
        isCorrect,
      ],
    );

    // Update streak for active question answering in latihan (minimal 1 soal latihan)
    void updateUserStreakForPractice(pool, userId);
  }

  const updatedCtx =
    !revealOnly && !isSandboxEvaluation && userId
      ? await getUserPracticeContext(userId)
      : ctx;

  return {
    limitReached: false,
    answerRequired: false,
    isCorrect,
    correctOptionId,
    correctAnswerText,
    solution: mapSolutionRow(q),
    dailyAnsweredCount: updatedCtx.dailyAnsweredCount,
    dailyLimit: updatedCtx.dailyLimit,
    isPremium: updatedCtx.isPremium,
    totalAnswered: updatedCtx.totalAnswered,
  };
}
