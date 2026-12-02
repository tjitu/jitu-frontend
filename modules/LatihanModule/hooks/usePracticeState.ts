"use client";
import { useSession } from "@/lib/auth-client";
import { getFirebaseAuth } from "@/lib/firebase";
import type { PracticeQuestionSummary } from "@/lib/practice-store";
import { onAuthStateChanged } from "firebase/auth";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LatihanModuleProps,
  QuestionAttempt,
  SANDBOX_TOKEN_STORAGE_KEY,
} from "../practice-shared";

export function usePracticeState({
  forceSandboxMode = false,
}: LatihanModuleProps) {
  const searchParams = useSearchParams();

  const { data: session } = useSession();

  const isSandboxMode =
    forceSandboxMode ||
    (searchParams.get("target") || "").toUpperCase() === "SANDBOX";

  const urlQuestionId = searchParams.get("questionId") || null;

  const urlToken = searchParams.get("token") || null;

  const [questions, setQuestions] = useState<PracticeQuestionSummary[]>([]);

  const [loading, setLoading] = useState(true);

  const [selectedSubtest, setSelectedSubtest] = useState("ALL");

  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");

  const [selectedBatch, setSelectedBatch] = useState("ALL");

  const [availableBatches, setAvailableBatches] = useState<string[]>([]);

  const [viewMode, setViewMode] = useState<"PRACTICE" | "HISTORY">(
    searchParams.get("view") === "history" ? "HISTORY" : "PRACTICE",
  );

  const [sandboxToken, setSandboxToken] = useState<string | null>(null);

  const [sandboxTokenReady, setSandboxTokenReady] = useState(!isSandboxMode);

  const [sandboxAuthorized, setSandboxAuthorized] = useState(true);

  const autoRevealedIdRef = useRef<string | null>(null);

  const [authUid, setAuthUid] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);

  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>({});

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const [shortAnswerInput, setShortAnswerInput] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const [skipping, setSkipping] = useState(false);

  const [approvingId, setApprovingId] = useState<string | null>(null);

  const [isSolutionOpen, setIsSolutionOpen] = useState(false);

  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);

  const [dailyAnsweredCount, setDailyAnsweredCount] = useState(0);

  const [totalAnswered, setTotalAnswered] = useState(0);

  const handleSubtestClick = (subId: string) => {
    if (subId === "ALL") {
      setSelectedSubtest("ALL");
      return;
    }

    setSelectedSubtest(subId);
  };

  const subtestScrollRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateSubtestScrollState = useCallback(() => {
    const el = subtestScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  }, []);

  useEffect(() => {
    const el = subtestScrollRef.current;
    if (!el) return;
    updateSubtestScrollState();
    el.addEventListener("scroll", updateSubtestScrollState, { passive: true });
    window.addEventListener("resize", updateSubtestScrollState);
    return () => {
      el.removeEventListener("scroll", updateSubtestScrollState);
      window.removeEventListener("resize", updateSubtestScrollState);
    };
  }, [updateSubtestScrollState]);

  const handleScrollSubtests = (direction: "left" | "right") => {
    if (!subtestScrollRef.current) return;
    const offset = direction === "left" ? -220 : 220;
    subtestScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      if (!isSandboxMode) {
        setSandboxToken(null);
        setSandboxTokenReady(true);
        return;
      }

      if (typeof window === "undefined") return;

      if (urlToken) {
        window.sessionStorage.setItem(SANDBOX_TOKEN_STORAGE_KEY, urlToken);
        setSandboxToken(urlToken);
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.delete("token");
        window.history.replaceState(
          {},
          "",
          `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`,
        );
      } else {
        const saved = window.sessionStorage.getItem(SANDBOX_TOKEN_STORAGE_KEY);
        setSandboxToken(saved || null);
      }
      setSandboxTokenReady(true);
    });
    return () => {
      active = false;
    };
  }, [isSandboxMode, urlToken]);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUid(user?.uid || null);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const getAuthHeaders = useCallback(async (): Promise<
    Record<string, string>
  > => {
    const headers: Record<string, string> = {};
    if (isSandboxMode && sandboxToken) {
      headers["x-sandbox-token"] = sandboxToken;
    }
    try {
      const auth = getFirebaseAuth();
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        if (token) headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore token errors and fall back to sandbox/anonymous headers
    }
    return headers;
  }, [isSandboxMode, sandboxToken]);

  return {
    searchParams,
    session,
    isSandboxMode,
    urlQuestionId,
    urlToken,
    questions,
    setQuestions,
    loading,
    setLoading,
    selectedSubtest,
    setSelectedSubtest,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedBatch,
    setSelectedBatch,
    availableBatches,
    setAvailableBatches,
    viewMode,
    setViewMode,
    sandboxToken,
    setSandboxToken,
    sandboxTokenReady,
    setSandboxTokenReady,
    sandboxAuthorized,
    setSandboxAuthorized,
    autoRevealedIdRef,
    authUid,
    setAuthUid,
    authReady,
    setAuthReady,
    activeQuestionId,
    setActiveQuestionId,
    attempts,
    setAttempts,
    selectedOptionId,
    setSelectedOptionId,
    shortAnswerInput,
    setShortAnswerInput,
    submitting,
    setSubmitting,
    skipping,
    setSkipping,
    approvingId,
    setApprovingId,
    isSolutionOpen,
    setIsSolutionOpen,
    isLoadingQuestion,
    setIsLoadingQuestion,
    dailyAnsweredCount,
    setDailyAnsweredCount,
    totalAnswered,
    setTotalAnswered,
    handleSubtestClick,
    subtestScrollRef,
    canScrollLeft,
    setCanScrollLeft,
    canScrollRight,
    setCanScrollRight,
    updateSubtestScrollState,
    handleScrollSubtests,
    getAuthHeaders,
  };
}
