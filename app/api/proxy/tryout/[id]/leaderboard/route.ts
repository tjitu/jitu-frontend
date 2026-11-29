import { loadTryoutAccess } from "@/lib/server/tryout-access";
import { areTryoutResultsAvailable } from "@/lib/tryout-results";
import { loadResultsReleaseDate } from "@/lib/server/results-release";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAppUser } from "@/lib/server-auth";
import { getDbPool } from "@/lib/db";
import { parsePtnTargets, PtnChoice } from "@/lib/target";
import { canPreviewTryout } from "../_lib/can-preview-tryout";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type TryoutParams = { params: Promise<{ id: string }> };

interface FinishedAttemptRow {
  userId: string;
  userName: string | null;
  target: string | null;
  totalScore: number | string | null;
  finishedAt: Date | string | null;
}

export async function GET(request: NextRequest, { params }: TryoutParams) {
  try {
    const user = await getAuthenticatedAppUser(request);
    if (!user) {
      return NextResponse.json(
        { message: "Silakan masuk terlebih dahulu." },
        { status: 401 },
      );
    }

    const { id: tryoutId } = await params;
    if ((tryoutId === "sandbox-test-free" || tryoutId === "sandbox-test-one-coin") &&
        !(await canPreviewTryout(request, user.id, tryoutId))) {
      return NextResponse.json({ message: "Tryout tidak ditemukan." }, { status: 404 });
    }
    const pool = getDbPool();

    const tryoutRes = await pool.query(
      `SELECT id, "scheduledEnd", "solutionPrice" FROM "TryOut" WHERE id = $1 LIMIT 1`,
      [tryoutId],
    );
    const tryout = tryoutRes.rows[0];

    if (!tryout) {
      return NextResponse.json(
        { message: "Tryout tidak ditemukan." },
        { status: 404 },
      );
    }

    // Final IRT scores and rankings are released together, for every registration method.
    const releaseDate = await loadResultsReleaseDate(pool, tryoutId, tryout.scheduledEnd);
    if (!areTryoutResultsAvailable(releaseDate)) {
      return NextResponse.json(
        { message: "Skor IRT dan peringkat tersedia setelah hasil dirilis." },
        { status: 403 },
      );
    }
    const access = (await loadTryoutAccess(pool, [tryoutId], user.id)).get(tryoutId);
    if (!access?.hasResultAccess) {
      return NextResponse.json({ message: `Pakai ${tryout.solutionPrice} coin untuk membuka skor IRT dan peringkat.`, solutionPrice: tryout.solutionPrice }, { status: 403 });
    }
    const scheduledEndDate = tryout.scheduledEnd ? new Date(tryout.scheduledEnd) : null;
    const prizeRows = await pool.query(`SELECT s->'prize' AS prize, (s->>'leaderboardHighlightCount')::integer AS "highlightCount" FROM (SELECT lifecycle_state($1) s) state`, [tryoutId]);
    const prizeConfig = prizeRows.rows[0]?.prize as { enabled?: boolean; winnerCount?: number } | undefined;

    // Deterministic, finalized ranking: score desc, earlier finish, attempt id.
    const { rows: attempts } = await pool.query<FinishedAttemptRow>(
      `SELECT r.user_id AS "userId", u.name AS "userName", u.target AS "target",
              r.score AS "totalScore", r.finished_at AS "finishedAt"
       FROM lifecycle_ranking($1) r JOIN "user" u ON u.id = r.user_id ORDER BY r.rank`,
      [tryoutId],
    );
    const eligibleAttempts = attempts;

    const mappedLeaderboard = eligibleAttempts.map((attempt, index) => {
      const parsed = parsePtnTargets(attempt.target);
      return {
        rank: index + 1,
        userId: attempt.userId,
        name: attempt.userName || "Peserta",
        score: Math.round(Number(attempt.totalScore) || 0),
        isCurrentUser: attempt.userId === user.id,
        target: attempt.target,
        pilihan1: parsed.pilihan1
          ? {
              rank: 0,
              totalParticipants: 0,
              uniId: parsed.pilihan1.uniId,
              university: parsed.pilihan1.university,
              acronym: parsed.pilihan1.acronym,
              jurusan: parsed.pilihan1.jurusan,
              logo: parsed.pilihan1.logo,
            }
          : null,
      };
    });

    let currentUserRank: {
      rank: number;
      totalParticipants: number;
      userId: string;
      name: string;
      score: number;
      isCurrentUser: boolean;
      target?: string | null;
      pilihan1?: any;
      choice1?: any;
    } | null = null;

    const userAttemptIndex = eligibleAttempts.findIndex((a) => a.userId === user.id);
    if (userAttemptIndex !== -1) {
      const userAttempt = eligibleAttempts[userAttemptIndex];
      const userTarget = parsePtnTargets(userAttempt.target);

      let choice1 = null;
      if (userTarget.pilihan1) {
        const targetUniId = userTarget.pilihan1.uniId?.toLowerCase();
        const targetAcronym = userTarget.pilihan1.acronym?.toLowerCase();
        const targetUni = userTarget.pilihan1.university?.toLowerCase();

        const isSameCampus = (choice: PtnChoice | null) => {
          if (!choice) return false;
          if (targetUniId && choice.uniId && choice.uniId.toLowerCase() === targetUniId && targetUniId !== "custom") return true;
          if (targetAcronym && choice.acronym && choice.acronym.toLowerCase() === targetAcronym) return true;
          if (targetUni && choice.university && choice.university.toLowerCase() === targetUni) return true;
          return false;
        };

        const choice1Attempts = mappedLeaderboard.filter((m) => {
          if (!m.pilihan1) return false;
          return isSameCampus(m.pilihan1 as unknown as PtnChoice);
        });

        const choice1RankIndex = choice1Attempts.findIndex((m) => m.userId === user.id);
        const choice1Rank = choice1RankIndex !== -1 ? choice1RankIndex + 1 : 1;
        const choice1Total = choice1Attempts.length > 0 ? choice1Attempts.length : 1;

        choice1 = {
          rank: choice1Rank,
          totalParticipants: choice1Total,
          uniId: userTarget.pilihan1.uniId,
          university: userTarget.pilihan1.university,
          acronym: userTarget.pilihan1.acronym,
          jurusan: userTarget.pilihan1.jurusan,
          logo: userTarget.pilihan1.logo,
        };
      }

      currentUserRank = {
        rank: userAttemptIndex + 1,
        totalParticipants: eligibleAttempts.length,
        userId: user.id,
        name: userAttempt.userName || "Peserta",
        score: Math.round(Number(userAttempt.totalScore) || 0),
        isCurrentUser: true,
        target: userAttempt.target,
        pilihan1: choice1,
        choice1,
      };
    }

    return NextResponse.json({
      highlightCount: Number(prizeRows.rows[0]?.highlightCount ?? 10),
      top10: mappedLeaderboard.slice(0, 10),
      all: mappedLeaderboard,
      currentUserRank,
      totalParticipants: eligibleAttempts.length,
      isOngoing: false,
      prize: { enabled: Boolean(prizeConfig?.enabled), winnerCount: Number(prizeConfig?.winnerCount ?? 0) },
    });
  } catch (error) {
    console.error("GET /api/proxy/tryout/[id]/leaderboard error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data leaderboard." },
      { status: 500 },
    );
  }
}
