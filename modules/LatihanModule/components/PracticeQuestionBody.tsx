"use client";
import { AnswerFormatGuide } from "@/components/answer-format-guide";
import { renderMathContent } from "@/components/interactive-solution-deck";
import { PracticeQuestionText } from "@/components/practice-question-text";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { CheckCircle2, XCircle } from "lucide-react";
import React from "react";
import { OPTION_LETTERS, QuestionAttempt } from "../practice-shared";

type Props = {
  showSolutionCard: boolean;
  activeQuestion: PracticeQuestionSummary;
  question: string;
  isActiveShortAnswer: boolean;
  guidance: string;
  incompleteOptions: boolean;
  currentAttempt: QuestionAttempt | null;
  shortAnswerInput: string;
  setShortAnswerInput: React.Dispatch<React.SetStateAction<string>>;
  selectedOptionId: string | null;
  setSelectedOptionId: React.Dispatch<React.SetStateAction<string | null>>;
};

export function PracticeQuestionBody({
  showSolutionCard,
  activeQuestion,
  question,
  isActiveShortAnswer,
  guidance,
  incompleteOptions,
  currentAttempt,
  shortAnswerInput,
  setShortAnswerInput,
  selectedOptionId,
  setSelectedOptionId,
}: Props) {
  return (
    <div
      className={
        showSolutionCard ? "flex-1 flex flex-col space-y-3.5" : "space-y-6"
      }
    >
      {/* Topic / Subtopic Breadcrumb */}
      {activeQuestion.topicTitle && (
        <div className="text-xs font-medium text-text-muted">
          Topik:{" "}
          <span className="text-text font-semibold">
            {activeQuestion.topicTitle}
          </span>
          {activeQuestion.subtopicTitle && (
            <span> › {activeQuestion.subtopicTitle}</span>
          )}
        </div>
      )}

      <div
        className={
          showSolutionCard
            ? "space-y-2.5 text-sm sm:text-[15px]"
            : "space-y-4 text-base sm:text-lg"
        }
      >
        <PracticeQuestionText
          narration={activeQuestion.narration}
          question={question}
        />
        {!isActiveShortAnswer && <AnswerFormatGuide text={guidance} />}
        {activeQuestion.imageUrl && (
          <div className="pt-1">
            <img
              src={activeQuestion.imageUrl}
              alt="Ilustrasi soal"
              className="max-h-96 w-auto rounded-xl border border-border object-contain bg-surface"
            />
          </div>
        )}
      </div>

      {/* Options List A - E or Short Answer Input */}
      {incompleteOptions ? (
        <p role="status" className="text-sm font-medium text-text-muted">
          Pilihan jawaban belum lengkap. Silakan lanjut ke soal lain.
        </p>
      ) : isActiveShortAnswer ? (
        <div className={showSolutionCard ? "space-y-2 pt-1" : "space-y-3 pt-2"}>
          <label
            htmlFor="practice-short-answer"
            className="block text-sm font-semibold text-text"
          >
            Jawaban singkat
          </label>
          <AnswerFormatGuide id="practice-format-guide" text={guidance} />
          <input
            id="practice-short-answer"
            aria-describedby={guidance ? "practice-format-guide" : undefined}
            type="text"
            disabled={Boolean(currentAttempt)}
            value={currentAttempt?.inputText ?? shortAnswerInput}
            onChange={(e) => setShortAnswerInput(e.target.value)}
            placeholder="Masukkan jawaban"
            className="w-full sm:max-w-xs px-4 py-3 rounded-xl border border-border bg-surface text-sm font-mono font-bold text-text focus:outline-none focus:border-primary disabled:opacity-75"
          />
          {currentAttempt && currentAttempt.correctAnswerText && (
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl inline-block">
              Kunci Jawaban Benar:{" "}
              <span className="font-mono font-bold">
                {currentAttempt.correctAnswerText}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className={showSolutionCard ? "space-y-2 pt-1" : "space-y-3 pt-2"}>
          <div className="text-xs font-semibold text-text-muted">
            <span>PILIH SALAH SATU JAWABAN:</span>
          </div>

          <div
            className={`grid grid-cols-1 ${showSolutionCard ? "gap-1.5" : "gap-2.5"}`}
          >
            {activeQuestion.options.map((opt, idx) => {
              const letter =
                OPTION_LETTERS[idx] || String.fromCharCode(65 + idx);
              const isSelected =
                (currentAttempt?.selectedOptionId || selectedOptionId) ===
                opt.id;
              const isEvaluated = Boolean(currentAttempt);
              const isCorrectAnswer =
                isEvaluated && currentAttempt?.correctOptionId === opt.id;
              const isSelectedWrong =
                isEvaluated && isSelected && !currentAttempt?.isCorrect;

              let optionBorderClass =
                "border-border bg-surface hover:border-blue-400 hover:bg-blue-50/30";
              let badgeClass = "bg-surface-muted text-text border-border";

              if (isEvaluated) {
                if (isCorrectAnswer) {
                  optionBorderClass =
                    "border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-500";
                  badgeClass = "bg-emerald-600 text-white border-emerald-600";
                } else if (isSelectedWrong) {
                  optionBorderClass =
                    "border-rose-400 bg-rose-50/90 ring-1 ring-rose-400";
                  badgeClass = "bg-rose-600 text-white border-rose-600";
                } else {
                  optionBorderClass =
                    "border-border/60 bg-surface/50 opacity-60";
                }
              } else if (isSelected) {
                optionBorderClass =
                  "border-primary bg-blue-50/70 ring-2 ring-primary/20";
                badgeClass =
                  "bg-primary text-on-primary border-primary font-bold";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isEvaluated}
                  onClick={() => {
                    setSelectedOptionId(opt.id);
                  }}
                  className={`w-full text-left rounded-xl border transition-all duration-150 flex items-center cursor-pointer disabled:cursor-default ${
                    showSolutionCard
                      ? "px-3.5 py-2.5 gap-3"
                      : "p-3.5 sm:p-4 gap-3.5 items-start"
                  } ${optionBorderClass}`}
                >
                  <span
                    className={`flex shrink-0 items-center justify-center rounded-lg border font-bold transition-colors ${
                      showSolutionCard
                        ? "h-6 w-6 text-[11px]"
                        : "h-7 w-7 text-xs"
                    } ${badgeClass}`}
                  >
                    {letter}
                  </span>

                  <div
                    className={`flex-1 text-text ${
                      showSolutionCard
                        ? "text-sm"
                        : "pt-0.5 text-sm sm:text-base"
                    }`}
                  >
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderMathContent(opt.content, {
                          animatedHighlights: false,
                        }),
                      }}
                    />
                  </div>

                  {/* State Checkmark / Cross icon */}
                  {isEvaluated && isCorrectAnswer && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                  {isEvaluated && isSelectedWrong && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
