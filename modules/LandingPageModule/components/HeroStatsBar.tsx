"use client";
import { CounterStat } from "./CounterStat";

export function HeroStatsBar() {
  return (
    <div className="pt-2 sm:pt-4">
      <div className="max-w-4xl mx-auto rounded-2xl bg-surface/90 backdrop-blur-md border border-border shadow-xs px-4 sm:px-6 py-4 sm:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border/80 gap-3 sm:gap-0">
          <CounterStat target={50} label="Paket Soal" />
          <CounterStat target={700} label="Materi" />
          <CounterStat target={15000} label="Soal UTBK/Masuk PTN" />
        </div>
      </div>
    </div>
  );
}
