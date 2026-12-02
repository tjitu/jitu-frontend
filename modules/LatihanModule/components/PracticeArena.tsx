"use client";
import { InteractiveSolutionDeck } from "@/components/interactive-solution-deck";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { ArrowRight, BookOpen, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import React from "react";
import { QuestionAttempt } from "../practice-shared";
import { PracticeHistoryTab } from "../PracticeHistoryTab";
import { PracticeQuestionCard } from "./PracticeQuestionCard";

type Props = {
  contentMaxWidthClass: string;
  isSandboxMode: boolean;
  viewMode: "PRACTICE" | "HISTORY";
  authUid: string | null;
  getAuthHeaders: () => Promise<Record<string, string>>;
  loading: boolean;
  sandboxAuthorized: boolean;
  fetchQuestions: () => Promise<void>;
  questions: PracticeQuestionSummary[];
  selectedSubtest: string;
  selectedDifficulty: string;
  selectedBatch: string;
  setSelectedSubtest: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBatch: React.Dispatch<React.SetStateAction<string>>;
  activeQuestion: PracticeQuestionSummary | null;
  showSolutionCard: boolean;
  isLoadingQuestion: boolean;
  approvingId: string | null;
  setQuestions: React.Dispatch<React.SetStateAction<PracticeQuestionSummary[]>>;
  setActiveQuestionId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsSolutionOpen: React.Dispatch<React.SetStateAction<boolean>>;
  incompleteOptions: boolean;
  handleApproveSandboxQuestion: (
    targetQ: PracticeQuestionSummary | null,
  ) => Promise<void>;
  question: string;
  isActiveShortAnswer: boolean;
  guidance: string;
  currentAttempt: QuestionAttempt | null;
  shortAnswerInput: string;
  setShortAnswerInput: React.Dispatch<React.SetStateAction<string>>;
  selectedOptionId: string | null;
  setSelectedOptionId: React.Dispatch<React.SetStateAction<string | null>>;
  submitting: boolean;
  handleSubmitAnswer: () => Promise<void>;
  handleRevealSolution: (
    targetQuestionArg?: PracticeQuestionSummary | null,
    silent?: boolean,
  ) => Promise<void>;
  skipping: boolean;
  handleSkipQuestion: () => Promise<void>;
  handleResetSandboxAttempt: (questionId: string) => void;
  activeQuestionIndex: number;
  handleNextQuestion: () => void;
  isSolutionOpen: boolean;
};

export function PracticeArena({
  contentMaxWidthClass,
  isSandboxMode,
  viewMode,
  authUid,
  getAuthHeaders,
  loading,
  sandboxAuthorized,
  fetchQuestions,
  questions,
  selectedSubtest,
  selectedDifficulty,
  selectedBatch,
  setSelectedSubtest,
  setSelectedBatch,
  activeQuestion,
  showSolutionCard,
  isLoadingQuestion,
  approvingId,
  setQuestions,
  setActiveQuestionId,
  setIsSolutionOpen,
  incompleteOptions,
  handleApproveSandboxQuestion,
  question,
  isActiveShortAnswer,
  guidance,
  currentAttempt,
  shortAnswerInput,
  setShortAnswerInput,
  selectedOptionId,
  setSelectedOptionId,
  submitting,
  handleSubmitAnswer,
  handleRevealSolution,
  skipping,
  handleSkipQuestion,
  handleResetSandboxAttempt,
  activeQuestionIndex,
  handleNextQuestion,
  isSolutionOpen,
}: Props) {
  return (
    <main
      className={`mx-auto px-4 sm:px-6 pt-6 transition-all duration-300 ${contentMaxWidthClass}`}
    >
      {!isSandboxMode && viewMode === "HISTORY" ? (
        <PracticeHistoryTab
          isAuthenticated={Boolean(authUid)}
          getAuthHeaders={getAuthHeaders}
        />
      ) : loading ? (
        <div className="space-y-4">
          <div className="h-14 rounded-2xl bg-surface border border-border animate-pulse" />
          <div className="h-96 rounded-2xl bg-surface border border-border animate-pulse p-8" />
        </div>
      ) : isSandboxMode && !sandboxAuthorized ? (
        <div className="text-center py-16 bg-surface border border-border rounded-2xl p-8 max-w-xl mx-auto">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 mx-auto mb-4">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-extrabold text-text mb-2">
            Akses Sandbox QC Diperlukan
          </h3>
          <p className="text-xs sm:text-sm text-text-muted max-w-md mx-auto leading-relaxed mb-6">
            Halaman pratinjau Antrean QC hanya dapat dibuka melalui tombol{" "}
            <strong className="text-text">Buka di Sandbox</strong> dari Control
            Center, atau dengan login menggunakan akun Sandbox JITU resmi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-hover transition-colors"
            >
              Login Akun Sandbox
            </Link>
            <button
              type="button"
              onClick={() => void fetchQuestions()}
              className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-text hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-20 bg-surface border border-border rounded-2xl p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mx-auto mb-3">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-text mb-1">
            {isSandboxMode
              ? selectedSubtest !== "ALL" ||
                selectedDifficulty !== "ALL" ||
                selectedBatch !== "ALL"
                ? "Belum ada soal QC untuk filter ini"
                : "Belum ada soal di Antrean QC"
              : "Belum ada soal untuk kategori ini"}
          </h3>
          <p className="text-xs text-text-muted max-w-sm mx-auto mb-4">
            {isSandboxMode
              ? selectedSubtest !== "ALL" || selectedBatch !== "ALL"
                ? "Coba ganti filter subtes atau batch untuk melihat soal Antrean QC lainnya."
                : "Saat ini tidak ada soal berstatus QC_SANDBOX yang menunggu tinjauan."
              : "Coba ganti filter subtes untuk menemukan soal latihan lainnya."}
          </p>
          {(!isSandboxMode ||
            selectedSubtest !== "ALL" ||
            selectedBatch !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedSubtest("ALL");
                setSelectedBatch("ALL");
              }}
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer"
            >
              {isSandboxMode ? "Reset Filter QC" : "Tampilkan Semua Subtes"}
            </button>
          )}
        </div>
      ) : activeQuestion ? (
        <div className="space-y-5">
          {/* ------------------------------------------------------------
                CARDS GRID: CARD SOAL (KIRI) + CARD PEMBAHASAN (KANAN)
                User Request: "bukan sidebar sebagai new window gini, tapi lebih ke card yang setara dengan card soal"
                ------------------------------------------------------------ */}
          <div
            className={`grid transition-all duration-300 ${
              showSolutionCard
                ? "grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                : "grid-cols-1 gap-6 items-start"
            }`}
          >
            <div
              className={`bg-surface border border-border rounded-2xl shadow-xs ${
                showSolutionCard
                  ? "lg:col-span-5 p-5 flex flex-col gap-4"
                  : "w-full p-6 sm:p-7 space-y-6"
              }`}
            >
              {/* 1-Second Loading Animation when switching questions */}
              {isLoadingQuestion ? (
                <div className="flex-1 py-20 flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in duration-200">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-primary shadow-inner">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-base font-bold text-text flex items-center justify-center gap-2">
                      <span>Memuat Soal Latihan...</span>
                    </div>
                    <p className="text-xs text-text-muted max-w-xs mx-auto">
                      Menyiapkan soal UTBK SNBT terbaik untuk latihanmu
                    </p>
                  </div>
                  <div className="w-48 h-1.5 bg-surface-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-[pulse_0.8s_ease-in-out_infinite] w-full" />
                  </div>
                </div>
              ) : (
                <PracticeQuestionCard
                  showSolutionCard={showSolutionCard}
                  activeQuestion={activeQuestion}
                  isSandboxMode={isSandboxMode}
                  approvingId={approvingId}
                  getAuthHeaders={getAuthHeaders}
                  questions={questions}
                  setQuestions={setQuestions}
                  setActiveQuestionId={setActiveQuestionId}
                  setIsSolutionOpen={setIsSolutionOpen}
                  incompleteOptions={incompleteOptions}
                  handleApproveSandboxQuestion={handleApproveSandboxQuestion}
                  question={question}
                  isActiveShortAnswer={isActiveShortAnswer}
                  guidance={guidance}
                  currentAttempt={currentAttempt}
                  shortAnswerInput={shortAnswerInput}
                  setShortAnswerInput={setShortAnswerInput}
                  selectedOptionId={selectedOptionId}
                  setSelectedOptionId={setSelectedOptionId}
                  submitting={submitting}
                  handleSubmitAnswer={handleSubmitAnswer}
                  handleRevealSolution={handleRevealSolution}
                  skipping={skipping}
                  handleSkipQuestion={handleSkipQuestion}
                  handleResetSandboxAttempt={handleResetSandboxAttempt}
                  activeQuestionIndex={activeQuestionIndex}
                  handleNextQuestion={handleNextQuestion}
                />
              )}
            </div>

            {isSolutionOpen && currentAttempt && currentAttempt.solution && (
              <div className="lg:col-span-7 lg:sticky lg:top-20 animate-in fade-in duration-200">
                <div className="bg-surface border border-border rounded-2xl shadow-xs overflow-hidden flex flex-col">
                  <InteractiveSolutionDeck
                    solution={currentAttempt.solution}
                    onClose={() => setIsSolutionOpen(false)}
                    className="border-0 shadow-none rounded-none"
                  />

                  {/* Card Pembahasan Bottom Controls */}
                  <div className="px-5 py-3.5 sm:py-4 border-t border-border bg-surface flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setIsSolutionOpen(false)}
                      className="px-3.5 py-1.5 rounded-xl border border-border text-xs font-semibold text-text hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      Tutup Pembahasan
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleNextQuestion();
                        setIsSolutionOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-hover transition-colors shadow-2xs cursor-pointer"
                    >
                      <span>
                        {questions.length > 1
                          ? "Lanjut ke Soal Berikutnya"
                          : "Selesaikan Soal Ini"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
