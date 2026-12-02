import { createHash } from "crypto";
import { getDbPool } from "../db";
import type { ApproveSandboxResult } from "./types";

export async function verifySandboxPreviewToken(
  token?: string | null,
): Promise<{
  valid: boolean;
  questionId: string | null;
  createdBy: string | null;
}> {
  const clean = String(token || "").trim();
  if (!/^[a-f0-9]{64}$/i.test(clean)) {
    return { valid: false, questionId: null, createdBy: null };
  }

  const pool = getDbPool();
  const tokenHash = createHash("sha256").update(clean).digest("hex");

  try {
    const res = await pool.query(
      `SELECT "question_id" AS "questionId", "created_by" AS "createdBy"
       FROM public."QcSandboxPreviewSession"
       WHERE "token_hash" = $1 AND "expires_at" > CURRENT_TIMESTAMP
       LIMIT 1`,
      [tokenHash],
    );
    if (res.rows.length === 0) {
      return { valid: false, questionId: null, createdBy: null };
    }
    return {
      valid: true,
      questionId: res.rows[0].questionId
        ? String(res.rows[0].questionId)
        : null,
      createdBy: res.rows[0].createdBy ? String(res.rows[0].createdBy) : null,
    };
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "42P01") {
      return { valid: false, questionId: null, createdBy: null };
    }
    throw err;
  }
}

export async function approveSandboxQuestion(
  questionId: string,
  reviewerLabel: string,
): Promise<ApproveSandboxResult> {
  const cleanId = String(questionId || "").trim();
  const cleanReviewer = String(reviewerLabel || "").trim() || "QC Sandbox";
  const pool = getDbPool();

  const existingRes = await pool.query(
    `SELECT "id", COALESCE("status", 'DRAFT') AS "status", COALESCE("target", 'DRAFT') AS "target"
     FROM public."Question"
     WHERE "id" = $1
     LIMIT 1`,
    [cleanId],
  );

  if (existingRes.rows.length === 0) {
    return {
      approved: false,
      questionId: cleanId,
      status: "UNKNOWN",
      target: "UNKNOWN",
      reviewedBy: null,
      reviewedAt: null,
      error: "Soal tidak ditemukan.",
      statusCode: 404,
    };
  }

  const existingStatus = String(
    existingRes.rows[0].status || "DRAFT",
  ).toUpperCase();
  if (existingStatus !== "QC_SANDBOX") {
    return {
      approved: false,
      questionId: cleanId,
      status: existingStatus,
      target: String(existingRes.rows[0].target || "DRAFT"),
      reviewedBy: null,
      reviewedAt: null,
      error:
        existingStatus === "READY"
          ? "Soal ini sudah berstatus READY."
          : `Hanya soal Antrean QC (QC_SANDBOX) yang bisa di-ACC langsung (status saat ini: ${existingStatus}).`,
      statusCode: 400,
    };
  }

  const updatedRes = await pool.query(
    `UPDATE public."Question" q
     SET
       "status" = 'READY',
       "target" = CASE
         WHEN COALESCE("target", 'DRAFT') IN ('DRAFT', 'SANDBOX') THEN 'BANK'
         ELSE "target"
       END,
       "revision_notes" = NULL,
       "reviewed_by" = $2,
       "reviewed_at" = CURRENT_TIMESTAMP,
       "updatedAt" = CURRENT_TIMESTAMP
     WHERE "id" = $1
       AND COALESCE("status", 'DRAFT') = 'QC_SANDBOX'
       AND (q.type::text <> 'PILIHAN_GANDA' OR (
         SELECT count(*) >= 2 AND count(*) FILTER (WHERE i.is_correct) = 1
           AND count(DISTINCT nullif(trim(i.content), '')) = count(*)
         FROM public."QuestionItem" i WHERE i.question_id = q.id
       ))
     RETURNING
       "id",
       COALESCE("status", 'READY') AS "status",
       COALESCE("target", 'BANK') AS "target",
       "reviewed_by" AS "reviewedBy",
       "reviewed_at" AS "reviewedAt"`,
    [cleanId, cleanReviewer],
  );

  if (updatedRes.rows.length === 0) {
    return {
      approved: false,
      questionId: cleanId,
      status: existingStatus,
      target: String(existingRes.rows[0].target || "DRAFT"),
      reviewedBy: null,
      reviewedAt: null,
      error:
        "Periksa kelengkapan pilihan dan kunci jawaban, lalu muat ulang status QC.",
      statusCode: 409,
    };
  }

  const row = updatedRes.rows[0];
  return {
    approved: true,
    questionId: String(row.id),
    status: String(row.status),
    target: String(row.target),
    reviewedBy: row.reviewedBy ? String(row.reviewedBy) : null,
    reviewedAt: row.reviewedAt ? new Date(row.reviewedAt).toISOString() : null,
  };
}
