"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { useTryoutUnlock } from "./useTryoutUnlock";
import { TryoutDetail } from "../interface";
import { invalidateDashboardCache } from "@/lib/api/DashboardApi";
import { invalidateTryoutCatalogCache } from "../../TryoutModule";
import {
  getTryoutDetail,
  getTryoutLeaderboard,
  LeaderboardData,
} from "@/lib/api/tryout";
import { startTryoutAttempt, registerTryout, TryoutStartError } from "@/lib/api/exam";
import { isTryoutRegistrationClosed } from "@/lib/tryout-registration";
import { isTryoutBeforeStart } from "@/lib/tryout-start";

export function useTryoutDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const tryoutId = params.id;

  const { data: session } = useSession();

  const [tryoutData, setTryoutData] = useState<TryoutDetail | null>(null);
  const [leaderboardData, setLeaderboardData] =
    useState<LeaderboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notStartedOpen, setNotStartedOpen] = useState(false);
  const [questionsUnavailableOpen, setQuestionsUnavailableOpen] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState("");

  const [isRegistering] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [isStartingAttempt, setIsStartingAttempt] = useState(false);

  // Modal states
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");

  const unlock = useTryoutUnlock(tryoutId, tryoutData?.tokenCost ?? 0, () => { void fetchDetail(); });
  const { setUnlockModalOpen } = unlock;

  const fetchDetail = async () => {
    if (!tryoutId) return;

    setError("");
    setLeaderboardError("");
    try {
      setIsLoading(true);
      const data = await getTryoutDetail(tryoutId);
      setTryoutData(data);
      if (searchParams.get("upgrade") === "true" && !data.isFree && data.unlockedSolutions.length === 0 &&
        (data.latestAttemptStatus !== "FINISHED" || data.resultsAvailable)) {
        setUnlockModalOpen(true);
      }

    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(err?.message || "Data gagal dimuat. Muat ulang halaman.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [tryoutId]);

  useEffect(() => {
    if (searchParams.get("belumDimulai") === "1" && tryoutData && isTryoutBeforeStart(tryoutData)) setNotStartedOpen(true);
    if (searchParams.get("soalBelumTersedia") === "1" && tryoutData?.actualQuestionCount === 0) setQuestionsUnavailableOpen(true);
  }, [searchParams, tryoutData]);

  useEffect(() => {
    if (!tryoutId || (tryoutData?.isRegistered && (tryoutData.latestAttemptStatus !== 'FINISHED' || tryoutData.resultsAvailable))) return;
    let active = true;
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      void getTryoutDetail(tryoutId).then(data => { if (active) setTryoutData(data); }).catch(() => {});
    };
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [tryoutId, tryoutData?.isRegistered, tryoutData?.latestAttemptStatus, tryoutData?.resultsAvailable]);

  const hasResultAccess = Boolean(tryoutData?.isFree || tryoutData?.unlockedSolutions.length);
  useEffect(() => {
    if (!tryoutId || !tryoutData?.resultsAvailable || !hasResultAccess || tryoutData.isSandboxAccount) {
      setLeaderboardData(null); return;
    }
    let active = true;
    void getTryoutLeaderboard(tryoutId).then(data => { if (active) setLeaderboardData(data); })
      .catch(() => { if (active) setLeaderboardError('Gagal memuat peringkat.'); });
    return () => { active = false; };
  }, [tryoutId, tryoutData?.resultsAvailable, tryoutData?.isSandboxAccount, hasResultAccess]);

  const ensureAttempt = async (): Promise<string> => {
    if (attemptId) return attemptId;

    setIsStartingAttempt(true);
    try {
      if (!tryoutId) throw new Error("Tryout ID tidak ditemukan.");
      if (!session?.user?.id) throw new Error("Sesi pengguna tidak ditemukan.");
      const id = await startTryoutAttempt(tryoutId, session.user.id);
      setAttemptId(id);
      return id;
    } finally {
      setIsStartingAttempt(false);
    }
  };

  const handleRegister = async () => {
    if (!tryoutId) return;
    try {
      const detail = await getTryoutDetail(tryoutId);
      setTryoutData(detail);
      if (isTryoutRegistrationClosed(detail)) return;
      setRegisterError("");
      setRegisterModalOpen(true);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Gagal memuat biaya pembahasan.");
    }
  };

  const onConfirmRegister = async (mode: "FREE" | "PREMIUM") => {
    if (!tryoutId) return;
    setRegisterLoading(true);
    setRegisterError("");

    try {
      const data = await registerTryout(tryoutId, mode, tryoutData?.tokenCost);
      toast.success(data.message || "Terdaftar di tryout.");
      invalidateDashboardCache();
      invalidateTryoutCatalogCache();
      setRegisterModalOpen(false);
      fetchDetail();
    } catch (e: any) {
      setRegisterError(e.message);
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleStart = async () => {
    setActionError("");
    try {
      if (tryoutData?.latestAttemptStatus === "FINISHED") {
        if (!tryoutData.resultsAvailable) return;
        const finishedId = tryoutData.latestFinishedAttemptId;
        if (!finishedId) {
          setActionError("Data pembahasan belum tersedia.");
          return;
        }

        if (!tryoutData.isFree && tryoutData.unlockedSolutions.length === 0) {
          setUnlockModalOpen(true);
          return;
        }

        router.push(
          `/tryout/${tryoutId}/exam/1?review=true&attemptId=${finishedId}`
        );
        return;
      }

      const id = await ensureAttempt();
      if (tryoutData?.isWaitingTransition && tryoutData?.nextSubtestOrder) {
        router.push(
          `/tryout/${tryoutId}/break/${tryoutData.nextSubtestOrder}?attemptId=${encodeURIComponent(
            id
          )}&expired=true`
        );
        return;
      }
      const orderToStart = tryoutData?.currentSubtestOrder || 1;
      router.push(`/tryout/${tryoutId}/exam/${orderToStart}?attemptId=${id}`);
    } catch (e: any) {
      if (e instanceof TryoutStartError && e.code === "TRYOUT_NOT_STARTED") setNotStartedOpen(true);
      else if (e instanceof TryoutStartError && e.code === "TRYOUT_QUESTIONS_UNAVAILABLE") setQuestionsUnavailableOpen(true);
      else setActionError(e?.message || "Gagal memulai tryout.");
    }
  };

  const handleStartSubtest = async (
    subtestOrder: number,
    isCompletedSubtest = false
  ) => {
    if (!tryoutId || !tryoutData) return;

    const isReviewMode =
      tryoutData.latestAttemptStatus === "FINISHED" || isCompletedSubtest;

    if (isReviewMode) {
      if (!tryoutData.resultsAvailable) return;
      if (!tryoutData.isFree && tryoutData.unlockedSolutions.length === 0) {
        setUnlockModalOpen(true);
        return;
      }
      const finishedAttemptId = tryoutData.latestFinishedAttemptId;
      if (!finishedAttemptId) {
        setActionError("Data pembahasan belum tersedia.");
        return;
      }
      router.push(
        `/tryout/${tryoutId}/exam/${subtestOrder}?review=true&attemptId=${encodeURIComponent(
          finishedAttemptId
        )}`
      );
      return;
    }

    setActionError("");
    try {
      const id = await ensureAttempt();
      router.push(
        `/tryout/${tryoutId}/exam/${subtestOrder}?attemptId=${encodeURIComponent(
          id
        )}`
      );
    } catch (e: any) {
      setActionError(e?.message || "Gagal memulai subtes.");
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return {
    tryoutId,
    tryoutData,
    leaderboardData,
    isLoading,
    error,
    actionError,
    notStartedOpen,
    setNotStartedOpen,
    questionsUnavailableOpen,
    setQuestionsUnavailableOpen,
    leaderboardError,
    isRegistering,
    isStartingAttempt,
    registerModalOpen,
    registerLoading,
    registerError,
    setRegisterModalOpen,
    ...unlock,
    fetchDetail,
    handleRegister,
    onConfirmRegister,
    handleStart,
    handleStartSubtest,
    formatDate,
    router,
    session,
  };
}
