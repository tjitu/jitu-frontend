"use client";
import { PracticeArena } from "./components/PracticeArena";
import { PracticeSubtestFilters } from "./components/PracticeSubtestFilters";
import { usePracticeController } from "./hooks/usePracticeController";
import { LatihanModuleProps } from "./practice-shared";

import { BookOpen, Crown, Flame, FlaskConical, History } from "lucide-react";
import { Suspense } from "react";

function LatihanModuleContent({
  forceSandboxMode = false,
}: LatihanModuleProps) {
  const model = usePracticeController({ forceSandboxMode });
  const {
    isSandboxMode,
    questions,
    viewMode,
    setViewMode,
    sandboxAuthorized,
    totalAnswered,
    contentMaxWidthClass,
  } = model;

  return (
    <div className="min-h-screen bg-bg pb-24 text-text selection:bg-blue-100 selection:text-blue-900">
      <div className="bg-surface border-b border-border shadow-2xs">
        {/* Block 1: Main Title & Mode Tabs */}
        <div className="border-b border-border/60">
          <div
            className={`${contentMaxWidthClass} mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 transition-all duration-300`}
          >
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 fill-orange-500 shrink-0" />
                <h1 className="text-lg sm:text-xl font-extrabold text-text tracking-tight m-0 whitespace-nowrap">
                  {isSandboxMode
                    ? "Sandbox Preview · Soal & Pembahasan"
                    : "Latihan Soal SNBT & UTBK"}
                </h1>

                {isSandboxMode ? (
                  <div className="flex items-center gap-1.5 ml-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 border border-amber-300 text-xs font-bold">
                      <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                      Sandbox QC
                    </span>
                    <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-muted text-text-muted border border-border text-[11px] font-semibold">
                      Pratinjau Antrean QC
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 ml-2 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-800 border border-amber-300 text-xs font-bold">
                    <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                    Akses Lengkap
                  </span>
                )}
              </div>

              {/* Primary Mode Switcher: Kerjakan Soal vs Riwayat & Pembahasan */}
              {!isSandboxMode && (
                <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center p-0.5 sm:p-1 rounded-xl bg-surface-muted border border-border gap-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("PRACTICE")}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "PRACTICE"
                        ? "bg-surface text-text shadow-2xs"
                        : "text-text-muted hover:text-text"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Kerjakan Soal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("HISTORY")}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === "HISTORY"
                        ? "bg-surface text-text shadow-2xs"
                        : "text-text-muted hover:text-text"
                    }`}
                  >
                    {<History className="w-3.5 h-3.5 text-primary" />}
                    <span>Riwayat & Pembahasan</span>
                    {totalAnswered > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-extrabold">
                        {totalAnswered}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {viewMode === "PRACTICE" && (
          <div className="border-b border-border/50 bg-surface-muted/20">
            <div
              className={`${contentMaxWidthClass} mx-auto px-4 sm:px-6 py-2 sm:py-2.5 transition-all duration-300`}
            >
              {isSandboxMode ? (
                sandboxAuthorized ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                      <FlaskConical className="w-4 h-4 text-amber-600" />
                      <span>{questions.length} Soal Antrean QC</span>
                    </div>
                    <span className="text-[11px] text-text-muted hidden sm:inline">
                      Mode Sandbox Quality Control
                    </span>
                  </div>
                ) : null
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface border border-border text-xs font-semibold text-text">
                    <span
                      aria-hidden="true"
                      className="text-sm font-bold text-primary leading-none"
                    >
                      ∞
                    </span>
                    <span>Unlimited</span>
                  </span>
                  <span className="text-[11px] text-text-muted hidden sm:inline">
                    Latihan tanpa batas kuota harian
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {viewMode === "PRACTICE" && (!isSandboxMode || sandboxAuthorized) && (
          <PracticeSubtestFilters {...model} />
        )}
      </div>

      <PracticeArena {...model} />

      {/* ------------------------------------------------------------
          POPUP MODAL: WHITE BACKGROUND (LIMIT vs UPGRADE MODES)
          ------------------------------------------------------------ */}
    </div>
  );
}

export function LatihanModule(props: LatihanModuleProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg pb-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 space-y-4">
            <div className="h-20 rounded-2xl bg-surface border border-border animate-pulse" />
            <div className="h-96 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
        </div>
      }
    >
      <LatihanModuleContent {...props} />
    </Suspense>
  );
}

export default LatihanModule;

export type { LatihanModuleProps } from "./practice-shared";
