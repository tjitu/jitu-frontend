"use client";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { splitQuestionGuidance } from "@/lib/question-guidance";
import { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { usePracticeState } from "./usePracticeState";

export function usePracticeQuestions(
  context: ReturnType<typeof usePracticeState>,
) {
  const {
    isSandboxMode,
    urlQuestionId,
    questions,
    setQuestions,
    setLoading,
    selectedSubtest,
    selectedDifficulty,
    selectedBatch,
    setAvailableBatches,
    sandboxTokenReady,
    setSandboxAuthorized,
    authReady,
    activeQuestionId,
    setActiveQuestionId,
    attempts,
    setDailyAnsweredCount,
    setTotalAnswered,
    getAuthHeaders,
  } = context;
  const fetchQuestions = useCallback(async () => {
    if (!authReady || !sandboxTokenReady) return;
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedSubtest !== "ALL") params.set("subtest", selectedSubtest);
      if (selectedDifficulty !== "ALL")
        params.set("difficulty", selectedDifficulty);
      if (isSandboxMode && selectedBatch !== "ALL")
        params.set("batch", selectedBatch);
      if (urlQuestionId) params.set("questionId", urlQuestionId);
      if (isSandboxMode) {
        params.set("target", "SANDBOX");
      }

      const headers = await getAuthHeaders();
      const res = await fetch(`/api/practice?${params.toString()}`, {
        headers,
      });
      const data = await res.json();
      if (typeof data.sandboxAuthorized === "boolean") {
        setSandboxAuthorized(data.sandboxAuthorized);
      } else {
        setSandboxAuthorized(true);
      }
      if (Array.isArray(data.availableBatches)) {
        setAvailableBatches(data.availableBatches);
      }

      if (data.success && Array.isArray(data.questions)) {
        setQuestions(data.questions);
        const preferred = urlQuestionId
          ? data.questions.find(
              (q: PracticeQuestionSummary) => q.id === urlQuestionId,
            )
          : null;
        setActiveQuestionId(
          preferred
            ? preferred.id
            : data.questions.length > 0
              ? data.questions[0].id
              : null,
        );

        if (typeof data.dailyAnsweredCount === "number") {
          setDailyAnsweredCount(data.dailyAnsweredCount);
        }
        if (typeof data.totalAnswered === "number")
          setTotalAnswered(data.totalAnswered);
      } else {
        toast.error("Gagal memuat bank latihan soal");
      }
    } catch (err) {
      console.error("Fetch questions error:", err);
      toast.error("Terjadi kesalahan jaringan saat mengambil soal");
    } finally {
      setLoading(false);
    }
  }, [
    authReady,
    sandboxTokenReady,
    setLoading,
    selectedSubtest,
    selectedDifficulty,
    isSandboxMode,
    selectedBatch,
    urlQuestionId,
    getAuthHeaders,
    setSandboxAuthorized,
    setAvailableBatches,
    setQuestions,
    setActiveQuestionId,
    setTotalAnswered,
    setDailyAnsweredCount,
  ]);

  useEffect(() => {
    void fetchQuestions();
  }, [fetchQuestions]);

  const activeQuestionIndex = useMemo(() => {
    if (!activeQuestionId) return -1;
    return questions.findIndex((q) => q.id === activeQuestionId);
  }, [questions, activeQuestionId]);

  const activeQuestion =
    activeQuestionIndex !== -1 ? questions[activeQuestionIndex] : null;

  const isActiveShortAnswer = Boolean(
    activeQuestion &&
    (activeQuestion.type === "SHORT_ANSWER" ||
      activeQuestion.type === "ISIAN_SINGKAT"),
  );

  const { question, guidance } = splitQuestionGuidance(
    activeQuestion?.content ?? "",
  );

  const incompleteOptions = Boolean(
    activeQuestion &&
    !isActiveShortAnswer &&
    (activeQuestion.options.length < 2 ||
      activeQuestion.options.some((option) => !option.content.trim())),
  );

  const currentAttempt = activeQuestion
    ? attempts[activeQuestion.id] || null
    : null;
  return {
    fetchQuestions,
    activeQuestionIndex,
    activeQuestion,
    isActiveShortAnswer,
    question,
    guidance,
    incompleteOptions,
    currentAttempt,
  };
}
