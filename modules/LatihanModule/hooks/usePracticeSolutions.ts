"use client";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import type { QuestionAttempt } from "../practice-shared";
import type { usePracticeActions } from "./usePracticeActions";
import type { usePracticeQuestions } from "./usePracticeQuestions";
import type { usePracticeState } from "./usePracticeState";

export function usePracticeSolutions(
  context: ReturnType<typeof usePracticeState> &
    ReturnType<typeof usePracticeQuestions> &
    ReturnType<typeof usePracticeActions>,
) {
  const {
    setDailyAnsweredCount,
    setTotalAnswered,
    isSandboxMode,
    urlQuestionId,
    questions,
    setQuestions,
    viewMode,
    sandboxAuthorized,
    autoRevealedIdRef,
    setActiveQuestionId,
    attempts,
    setAttempts,
    selectedOptionId,
    setSelectedOptionId,
    setShortAnswerInput,
    setSubmitting,
    approvingId,
    setApprovingId,
    isSolutionOpen,
    setIsSolutionOpen,
    getAuthHeaders,
    activeQuestion,
    currentAttempt,
  } = context;

  const handleRevealSolution = useCallback(
    async (
      targetQuestionArg?: PracticeQuestionSummary | null,
      silent = false,
    ) => {
      const targetQ = targetQuestionArg || activeQuestion;
      if (!targetQ) return;

      try {
        setSubmitting(true);
        const authHeaders = await getAuthHeaders();
        const res = await fetch("/api/practice", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            questionId: targetQ.id,
            revealOnly: true,
            sandbox: isSandboxMode,
          }),
        });

        const data = await res.json();
        if (res.status === 401 || data.requiresAuth) {
          if (!silent)
            toast.error(
              data.error ||
                "Silakan login terlebih dahulu untuk melihat pembahasan.",
            );
          return;
        }
        if (!res.ok) {
          toast.error(data.error || "Gagal mengakses soal.");
          return;
        }

        if (data.success) {
          const newAttempt: QuestionAttempt = {
            selectedOptionId: null,
            isCorrect: false,
            correctOptionId: data.correctOptionId,
            correctAnswerText: data.correctAnswerText || null,
            solution: data.solution,
            isRevealOnly: true,
          };

          setAttempts((prev) => ({
            ...prev,
            [targetQ.id]: newAttempt,
          }));

          if (typeof data.dailyAnsweredCount === "number")
            setDailyAnsweredCount(data.dailyAnsweredCount);
          if (typeof data.totalAnswered === "number")
            setTotalAnswered(data.totalAnswered);

          if (data.solution) {
            setIsSolutionOpen(true);
            if (!silent)
              toast.info("Pembahasan interaktif terbuka di kartu samping.");
          } else if (!silent) {
            toast.info(
              "Kunci jawaban ditampilkan. Soal ini belum memiliki catatan pembahasan.",
            );
          }
        } else if (!silent) {
          toast.error(data.error || data.message || "Gagal membuka pembahasan");
        }
      } catch (err) {
        console.error("Reveal solution error:", err);
        if (!silent) toast.error("Terjadi kesalahan saat memuat pembahasan");
      } finally {
        setSubmitting(false);
      }
    },
    [
      activeQuestion,
      setSubmitting,
      getAuthHeaders,
      isSandboxMode,
      setAttempts,
      setDailyAnsweredCount,
      setTotalAnswered,
      setIsSolutionOpen,
    ],
  );

  const handleApproveSandboxQuestion = async (
    targetQ: PracticeQuestionSummary | null,
  ) => {
    if (!isSandboxMode || !targetQ || approvingId) return;
    const wasSolutionOpen = isSolutionOpen;
    try {
      setApprovingId(targetQ.id);
      const authHeaders = await getAuthHeaders();
      const res = await fetch("/api/practice/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ questionId: targetQ.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal meng-ACC soal ke status Ready.");
        return;
      }

      toast.success("Soal berhasil di-ACC dan dipindahkan ke status Ready!");

      const idx = questions.findIndex((q) => q.id === targetQ.id);
      const remaining = questions.filter((q) => q.id !== targetQ.id);

      setAttempts((prev) => {
        const next = { ...prev };
        delete next[targetQ.id];
        return next;
      });
      setQuestions(remaining);
      setSelectedOptionId(null);
      setShortAnswerInput("");

      if (remaining.length > 0) {
        const nextQ =
          remaining[Math.min(Math.max(idx, 0), remaining.length - 1)];
        setActiveQuestionId(nextQ.id);
        if (wasSolutionOpen) {
          if (attempts[nextQ.id]?.solution) {
            setIsSolutionOpen(true);
          } else {
            void handleRevealSolution(nextQ, true);
          }
        }
      } else {
        setActiveQuestionId(null);
        setIsSolutionOpen(false);
      }
    } catch (err) {
      console.error("Approve sandbox question error:", err);
      toast.error("Terjadi kesalahan jaringan saat meng-ACC soal.");
    } finally {
      setApprovingId(null);
    }
  };

  useEffect(() => {
    if (
      !isSandboxMode ||
      !sandboxAuthorized ||
      !urlQuestionId ||
      !activeQuestion
    )
      return;
    if (activeQuestion.id !== urlQuestionId) return;
    if (autoRevealedIdRef.current === activeQuestion.id) return;
    if (attempts[activeQuestion.id]) {
      autoRevealedIdRef.current = activeQuestion.id;
      if (attempts[activeQuestion.id].solution) setIsSolutionOpen(true);
      return;
    }

    autoRevealedIdRef.current = activeQuestion.id;
    void handleRevealSolution(activeQuestion, true);
  }, [
    isSandboxMode,
    sandboxAuthorized,
    urlQuestionId,
    activeQuestion,
    attempts,
    handleRevealSolution,
    autoRevealedIdRef,
    setIsSolutionOpen,
  ]);

  const selectedOptionObj = activeQuestion?.options.find(
    (o) => o.id === (currentAttempt?.selectedOptionId || selectedOptionId),
  );

  const correctOptionObj = activeQuestion?.options.find(
    (o) => o.id === currentAttempt?.correctOptionId,
  );

  const showSolutionCard = Boolean(isSolutionOpen && currentAttempt?.solution);

  const contentMaxWidthClass =
    !isSandboxMode && viewMode === "HISTORY"
      ? "max-w-5xl"
      : showSolutionCard
        ? "max-w-[1580px]"
        : "max-w-4xl";
  return {
    handleRevealSolution,
    handleApproveSandboxQuestion,
    selectedOptionObj,
    correctOptionObj,
    showSolutionCard,
    contentMaxWidthClass,
  };
}
