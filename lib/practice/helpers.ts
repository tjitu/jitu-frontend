import type { QuestionSolutionData, SolutionStep } from "./types";

export const SUBTEST_ALIASES: Record<string, string[]> = {
  PENALARAN_UMUM: ["PU", "PENALARAN_UMUM"],
  PENGETAHUAN_KUANTITATIF: ["PK", "PENGETAHUAN_KUANTITATIF"],
  PENALARAN_MATEMATIKA: ["PM", "PENALARAN_MATEMATIKA"],
  PEMAHAMAN_BACAAN_MENULIS: [
    "PBM",
    "PEMAHAMAN_BACAAN",
    "PEMAHAMAN_BACAAN_MENULIS",
  ],
  PENGETAHUAN_PEMAHAMAN_UMUM: [
    "PPU",
    "PENGETAHUAN_UMUM",
    "PENGETAHUAN_PEMAHAMAN_UMUM",
  ],
  LITERASI_INDONESIA: [
    "LBI",
    "LITERASI_INDONESIA",
    "LITERASI_BAHASA_INDONESIA",
  ],
  LITERASI_INGGRIS: ["LBE", "LITERASI_INGGRIS", "LITERASI_BAHASA_INGGRIS"],
};

export function expandSubtestAliases(raw?: string): string[] {
  const clean = (raw || "").toUpperCase().trim();
  if (!clean || clean === "ALL") return [];
  for (const aliases of Object.values(SUBTEST_ALIASES)) {
    if (aliases.includes(clean)) return aliases;
  }
  return [clean];
}

export function normalizeAnswerText(val?: string | null): string {
  return String(val ?? "")
    .trim()
    .replace(/\s+/g, "")
    .replace(",", ".")
    .toLowerCase();
}

export interface SolutionRow {
  solutionId?: string;
  solutionSteps?: SolutionStep[] | string;
  solutionStaticContent?: string;
  solutionQuickTrick?: string;
  solutionKeyFormula?: string;
  solutionDefaultView?: string;
}

export function mapSolutionRow(row: SolutionRow): QuestionSolutionData | null {
  if (!row || !row.solutionId) return null;
  let parsedSteps: SolutionStep[] = [];
  if (Array.isArray(row.solutionSteps)) {
    parsedSteps = row.solutionSteps;
  } else if (typeof row.solutionSteps === "string") {
    try {
      const p = JSON.parse(row.solutionSteps);
      if (Array.isArray(p)) parsedSteps = p;
    } catch {
      parsedSteps = [];
    }
  }
  return {
    id: String(row.solutionId),
    steps: parsedSteps,
    staticContent: row.solutionStaticContent || null,
    quickTrick: row.solutionQuickTrick || null,
    keyFormula: row.solutionKeyFormula || null,
    defaultView: row.solutionDefaultView || "INTERACTIVE",
  };
}
