"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import type { QuestionAttempt } from "../practice-shared";
import { OPTION_LETTERS } from "../practice-shared";
import type { usePracticeQuestions } from "./usePracticeQuestions";
import type { usePracticeState } from "./usePracticeState";

export function usePracticeActions(
  context: ReturnType<typeof usePracticeState> &
    ReturnType<typeof usePracticeQuestions>,
) {
  const {
    setDailyAnsweredCount,
    setTotalAnswered,
    isSandboxMode,
    questions,
    setQuestions,
    authUid,
    activeQuestionId,
    setActiveQuestionId,
    attempts,
    setAttempts,
    selectedOptionId,
    setSelectedOptionId,
    shortAnswerInput,
    setShortAnswerInput,
    setSubmitting,
    skipping,
    setSkipping,
    isSolutionOpen,
    setIsSolutionOpen,
    getAuthHeaders,
    activeQuestionIndex,
    activeQuestion,
    isActiveShortAnswer,
    incompleteOptions,
    currentAttempt,
  } = context;

  useEffect(() => {
    if (activeQuestion) {
      const existing = attempts[activeQuestion.id];
      if (existing) {
        setSelectedOptionId(existing.selectedOptionId);
        setShortAnswerInput(existing.inputText || "");
      } else {
        setSelectedOptionId(null);
        setShortAnswerInput("");
        setIsSolutionOpen(false);
      }
    }
  }, [
    activeQuestion,
    activeQuestionId,
    attempts,
    setIsSolutionOpen,
    setSelectedOptionId,
    setShortAnswerInput,
  ]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName))
        return;

      if (e.key === "Escape" && isSolutionOpen) {
        setIsSolutionOpen(false);
        return;
      }

      if (
        activeQuestion &&
        !currentAttempt &&
        !isActiveShortAnswer &&
        !incompleteOptions
      ) {
        const key = e.key.toUpperCase();
        const optionIndex = OPTION_LETTERS.indexOf(key);
        if (optionIndex !== -1 && activeQuestion.options[optionIndex]) {
          setSelectedOptionId(activeQuestion.options[optionIndex].id);
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [
    isSolutionOpen,
    activeQuestion,
    currentAttempt,
    isActiveShortAnswer,
    incompleteOptions,
    setIsSolutionOpen,
    setSelectedOptionId,
  ]);

  const handleSelectQuestion = (qId: string) => {
    if (qId === activeQuestionId) return;
    if (!isSandboxMode && activeQuestion && attempts[activeQuestion.id]) {
      setQuestions((prev) => prev.filter((q) => q.id !== activeQuestion.id));
    }
    setIsSolutionOpen(Boolean(isSandboxMode && attempts[qId]?.solution));
    setActiveQuestionId(qId);
  };

  const handleNextQuestion = () => {
    if (!activeQuestion) return;
    setSelectedOptionId(null);
    setShortAnswerInput("");

    if (!isSandboxMode && attempts[activeQuestion.id]) {
      setIsSolutionOpen(false);
      const remaining = questions.filter((q) => q.id !== activeQuestion.id);
      setQuestions(remaining);
      if (remaining.length > 0) {
        const nextIdx = Math.min(activeQuestionIndex, remaining.length - 1);
        setActiveQuestionId(remaining[nextIdx].id);
      } else {
        setActiveQuestionId(null);
      }
      return;
    }

    if (activeQuestionIndex < questions.length - 1) {
      const nextQ = questions[activeQuestionIndex + 1];
      setIsSolutionOpen(Boolean(isSandboxMode && attempts[nextQ.id]?.solution));
      setActiveQuestionId(nextQ.id);
    }
  };

  const handlePrevQuestion = () => {
    if (activeQuestionIndex > 0) {
      const prevQ = questions[activeQuestionIndex - 1];
      setIsSolutionOpen(Boolean(isSandboxMode && attempts[prevQ.id]?.solution));
      setActiveQuestionId(prevQ.id);
    }
  };

  const handleResetSandboxAttempt = (questionId: string) => {
    setAttempts((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setSelectedOptionId(null);
    setShortAnswerInput("");
    setIsSolutionOpen(false);
  };

  const handleSkipQuestion = async () => {
    if (!activeQuestion || currentAttempt || skipping) return;
    if (questions.length <= 1) {
      toast.info("Ini satu-satunya soal yang tersisa di filter ini.");
      return;
    }

    const skippedId = activeQuestion.id;
    const rest = questions.filter((q) => q.id !== skippedId);
    const reordered = [
      ...rest,
      { ...activeQuestion, isPreviouslySkipped: true },
    ];
    setQuestions(reordered);
    setActiveQuestionId(reordered[0].id);
    setSelectedOptionId(null);
    setShortAnswerInput("");
    setIsSolutionOpen(false);
    toast.info("Soal dilewati & dipindahkan ke antrean belakang.");

    if (!isSandboxMode && authUid) {
      try {
        setSkipping(true);
        const headers = await getAuthHeaders();
        await fetch("/api/practice/skip", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify({ questionId: skippedId }),
        });
      } catch {
        // Queue already updated in UI; DB skip is best-effort
      } finally {
        setSkipping(false);
      }
    }
  };

  const handleSubmitAnswer = async () => {
    if (!activeQuestion) return;
    if (!isActiveShortAnswer && !selectedOptionId) {
      toast.info("Pilih salah satu opsi jawaban terlebih dahulu");
      return;
    }
    if (isActiveShortAnswer && !shortAnswerInput.trim()) {
      toast.info("Tuliskan jawaban terlebih dahulu");
      return;
    }

    try {
      setSubmitting(true);
      const authHeaders = await getAuthHeaders();
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          selectedOptionId: isActiveShortAnswer ? null : selectedOptionId,
          inputText: isActiveShortAnswer ? shortAnswerInput.trim() : null,
          sandbox: isSandboxMode,
        }),
      });

      const data = await res.json();
      if (res.status === 401 || data.requiresAuth) {
        toast.error(
          data.error ||
            "Silakan login ke akun terlebih dahulu untuk menjawab soal.",
        );
        return;
      }
      if (!res.ok) {
        toast.error(data.error || "Gagal mengakses soal.");
        return;
      }

      if (data.success) {
        const newAttempt: QuestionAttempt = {
          selectedOptionId: isActiveShortAnswer ? null : selectedOptionId,
          inputText: isActiveShortAnswer ? shortAnswerInput.trim() : null,
          isCorrect: data.isCorrect,
          correctOptionId: data.correctOptionId,
          correctAnswerText: data.correctAnswerText || null,
          solution: data.solution,
          isRevealOnly: false,
        };

        setAttempts((prev) => ({
          ...prev,
          [activeQuestion.id]: newAttempt,
        }));

        if (typeof data.dailyAnsweredCount === "number")
          setDailyAnsweredCount(data.dailyAnsweredCount);
        if (typeof data.totalAnswered === "number")
          setTotalAnswered(data.totalAnswered);

        setIsSolutionOpen(true);

        if (data.isCorrect) {
          toast.success(
            "Jawaban kamu benar! 🎉 Pembahasan terbuka di samping.",
          );
        } else {
          toast.error("Jawaban belum tepat. Cek pembahasan di kartu samping.");
        }
      } else {
        toast.error(data.error || data.message || "Gagal memeriksa jawaban");
      }
    } catch (err) {
      console.error("Submit answer error:", err);
      toast.error("Terjadi kesalahan saat memeriksa jawaban");
    } finally {
      setSubmitting(false);
    }
  };
  return {
    handleSelectQuestion,
    handleNextQuestion,
    handlePrevQuestion,
    handleResetSandboxAttempt,
    handleSkipQuestion,
    handleSubmitAnswer,
  };
}
