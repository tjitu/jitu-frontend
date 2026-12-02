"use client";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { getSubtestInfo } from "@/modules/TryoutDetailModule/components/SubtestIcons";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Loader2,
  RotateCcw,
  SkipForward,
  Sparkles,
  XCircle,
} from "lucide-react";
import React from "react";
import { toast } from "sonner";
import { DIFFICULTIES, QuestionAttempt } from "../practice-shared";
import { PracticeQuestionBody } from "./PracticeQuestionBody";
import { SandboxRevisionButton } from "./SandboxRevisionButton";
type Props = {
  showSolutionCard: boolean;
  activeQuestion: PracticeQuestionSummary;
  isSandboxMode: boolean;
  approvingId: string | null;
  getAuthHeaders: () => Promise<Record<string, string>>;
  questions: PracticeQuestionSummary[];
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
};
export function PracticeQuestionCard({
  showSolutionCard,
  activeQuestion,
  isSandboxMode,
  approvingId,
  getAuthHeaders,
  questions,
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
}: Props) {
  return (
    <>
      {/* Question Metadata Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 border-b border-border ${
          showSolutionCard ? "pb-3" : "pb-4"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {(() => {
            const subInfo = getSubtestInfo(activeQuestion.subtest);
            const SubIcon = subInfo.IconComponent;
            return (
              <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-text">
                <SubIcon
                  size={18}
                  className="text-primary shrink-0 stroke-[2.2]"
                />
                <span>{subInfo.name}</span>
              </div>
            );
          })()}
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              DIFFICULTIES.find((d) => d.id === activeQuestion.difficulty)
                ?.color || "text-gray-700 bg-gray-50 border-gray-200"
            }`}
          >
            {activeQuestion.difficulty}
          </span>
          {isSandboxMode && activeQuestion.batch && (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Batch: {activeQuestion.batch}
            </span>
          )}
        </div>
        {isSandboxMode && (
          <SandboxRevisionButton
            key={activeQuestion.id}
            questionId={activeQuestion.id}
            disabled={Boolean(approvingId)}
            getAuthHeaders={getAuthHeaders}
            onRevised={(id) => {
              const remaining = questions.filter(
                (question) => question.id !== id,
              );
              setQuestions(remaining);
              setActiveQuestionId(remaining[0]?.id || null);
              setIsSolutionOpen(false);
              toast.success(
                "Feedback tersimpan. Soal dipindahkan ke Kotak Revisi.",
              );
            }}
          />
        )}
        {isSandboxMode && (
          <button
            type="button"
            disabled={Boolean(approvingId) || incompleteOptions}
            onClick={() => void handleApproveSandboxQuestion(activeQuestion)}
            title="Lolos QC dan langsung ubah status soal ke READY"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ml-auto"
          >
            {approvingId === activeQuestion.id ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ACC ke Ready</span>
              </>
            )}
          </button>
        )}
      </div>
      <PracticeQuestionBody
        showSolutionCard={showSolutionCard}
        activeQuestion={activeQuestion}
        question={question}
        isActiveShortAnswer={isActiveShortAnswer}
        guidance={guidance}
        incompleteOptions={incompleteOptions}
        currentAttempt={currentAttempt}
        shortAnswerInput={shortAnswerInput}
        setShortAnswerInput={setShortAnswerInput}
        selectedOptionId={selectedOptionId}
        setSelectedOptionId={setSelectedOptionId}
      />
      {/* ------------------------------------------------------------
                        BOTTOM ACTION TOOLBAR OF CARD SOAL
                        ------------------------------------------------------------ */}
      <div
        className={`border-t border-border flex flex-wrap items-center justify-between gap-2.5 ${
          showSolutionCard ? "pt-3 mt-auto" : "pt-4"
        }`}
      >
        {!currentAttempt ? (
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {
              <button
                type="button"
                disabled={
                  submitting ||
                  incompleteOptions ||
                  (isActiveShortAnswer
                    ? !shortAnswerInput.trim()
                    : !selectedOptionId)
                }
                onClick={handleSubmitAnswer}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-bold text-sm shadow-xs transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>Memeriksa Jawaban...</>
                ) : (
                  <>
                    <Check className="w-4 h-4" /> Periksa Jawaban
                  </>
                )}
              </button>
            }
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleRevealSolution()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-text hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Buka Pembahasan
              Langsung
            </button>

            <button
              type="button"
              disabled={submitting || skipping || questions.length <= 1}
              onClick={() => void handleSkipQuestion()}
              title="Lewati sementara soal ini untuk dikerjakan nanti"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border text-xs font-semibold text-text-muted hover:text-text hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" /> Lewati (Skip)
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* If Card Pembahasan is closed, show button to re-open it */}
            {!showSolutionCard && (
              <button
                type="button"
                onClick={() => setIsSolutionOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-bold text-xs sm:text-sm shadow-sm transition-all duration-150 flex items-center gap-2 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                Buka Pembahasan Interaktif ({activeQuestion.stepsCount} Slide)
              </button>
            )}

            {isSandboxMode && (
              <button
                type="button"
                onClick={() => handleResetSandboxAttempt(activeQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface hover:bg-surface-muted text-text text-xs font-bold transition-colors cursor-pointer ${
                  showSolutionCard ? "px-3.5 py-2" : "px-4 py-2.5"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Uji Jawab Ulang
              </button>
            )}

            {(!isSandboxMode || activeQuestionIndex < questions.length - 1) && (
              <button
                type="button"
                onClick={handleNextQuestion}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-blue-50/60 hover:bg-blue-50 text-primary text-xs font-bold transition-colors cursor-pointer ${
                  showSolutionCard ? "px-3.5 py-2" : "px-4 py-2.5"
                }`}
              >
                <span>
                  {isSandboxMode
                    ? "Soal QC Berikutnya"
                    : questions.length > 1
                      ? "Soal Berikutnya"
                      : "Selesaikan Soal Ini"}
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Score Status Pill */}
        {currentAttempt && !currentAttempt.isRevealOnly && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl text-xs font-bold ${
              showSolutionCard ? "px-3 py-1.5" : "px-3.5 py-1.5"
            } ${
              currentAttempt.isCorrect
                ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                : "bg-rose-50 text-rose-800 border border-rose-300"
            }`}
          >
            {currentAttempt.isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Jawaban Benar (+{activeQuestion.points} Poin)
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-600" />
                Jawaban Belum Tepat
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
