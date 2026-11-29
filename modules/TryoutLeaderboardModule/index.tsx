"use client";

import React from "react";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTryoutLeaderboard } from "./hooks/useTryoutLeaderboard";
import { LeaderboardSummaryCard } from "./components/LeaderboardSummaryCard";
import { LeaderboardTable } from "./components/LeaderboardTable";
import { PrizeClaimSection } from "@/components/prize/prize-claim-section";
import Link from "next/link";

export function TryoutLeaderboardModule() {
  const {
    tryoutId,
    tryoutData,
    leaderboardData,
    isLoading,
    error,
    p1,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    filteredItems,
    router,
    refetch,
    resultsState,
    setPrize,
  } = useTryoutLeaderboard();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
          MEMUAT LEADERBOARD TRYOUT...
        </p>
      </div>
    );
  }

  if (error || !tryoutData) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-8 max-w-lg mx-auto text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-danger mx-auto" />
          <h3 className="font-display text-xl font-bold text-text">
            {tryoutData && !tryoutData.resultsAvailable ? "Peringkat belum tersedia" : "Leaderboard gagal dimuat"}
          </h3>
          <p className="text-sm text-text-muted">
            {error || "Tryout tidak ditemukan."}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              onClick={() => router.push(`/tryout/${tryoutId}`)}
              variant="outline"
            >
              Kembali ke Tryout
            </Button>
            <Button onClick={refetch} variant="default">
              Muat Ulang
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const prizeOn = Boolean(leaderboardData?.prize?.enabled);
  const winners = leaderboardData?.prize?.winnerCount || 10;
  const totalParticipants =
    leaderboardData?.totalParticipants || tryoutData.participants || 0;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Back Navigation & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/tryout/${tryoutId}`)}
          className="text-text-muted hover:text-text -ml-2 font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Kembali ke Detail Tryout
        </Button>
      </div>

      <PrizeClaimSection tryoutId={tryoutId} prize={resultsState?.prize ?? null} onChanged={setPrize} />

      {resultsState && !resultsState.discussionAccess && resultsState.registrationMethod === "FREE" && !resultsState.lifecycle.fullyFree && (
        <p className="text-xs text-text-muted">Pembahasan tersedia untuk peserta Coin atau Premium.</p>
      )}
      {resultsState?.discussionAccess && (
        <p className="text-sm">
          <Link href={`/tryout/${tryoutId}`} className="font-semibold text-primary underline">Buka pembahasan</Link>
        </p>
      )}

      {/* User's Personal Ranking Card */}
      <LeaderboardSummaryCard
        leaderboardData={leaderboardData}
        p1={p1}
        totalParticipants={totalParticipants}
      />

      {/* Full Leaderboard Table with Tabs & Search */}
      <LeaderboardTable
        items={filteredItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        p1={p1}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        winnerCount={prizeOn ? winners : 0}
      />
    </div>
  );
}

export default TryoutLeaderboardModule;
