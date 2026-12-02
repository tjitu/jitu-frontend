"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";
import { SUBTEST_FILTER_ITEMS } from "../practice-shared";

type Props = {
  contentMaxWidthClass: string;
  handleScrollSubtests: (direction: "left" | "right") => void;
  canScrollLeft: boolean;
  subtestScrollRef: React.RefObject<HTMLDivElement | null>;
  isSandboxMode: boolean;
  selectedBatch: string;
  setSelectedBatch: React.Dispatch<React.SetStateAction<string>>;
  availableBatches: string[];
  selectedSubtest: string;
  handleSubtestClick: (subId: string) => void;
  canScrollRight: boolean;
};

export function PracticeSubtestFilters({
  contentMaxWidthClass,
  handleScrollSubtests,
  canScrollLeft,
  subtestScrollRef,
  isSandboxMode,
  selectedBatch,
  setSelectedBatch,
  availableBatches,
  selectedSubtest,
  handleSubtestClick,
  canScrollRight,
}: Props) {
  return (
    <div className="bg-surface">
      <div
        className={`${contentMaxWidthClass} mx-auto px-4 sm:px-6 py-2 sm:py-2.5 transition-all duration-300`}
      >
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          {/* Left Scroll Arrow */}
          <button
            type="button"
            onClick={() => handleScrollSubtests("left")}
            disabled={!canScrollLeft}
            title="Geser subtes ke kiri"
            aria-label="Scroll subtests left"
            className={`w-7 h-7 rounded-full bg-surface border border-border shadow-2xs flex items-center justify-center text-text hover:text-primary transition-all shrink-0 ${
              canScrollLeft
                ? "opacity-100 hover:bg-surface-muted cursor-pointer"
                : "opacity-25 cursor-not-allowed pointer-events-none"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Subtest Scroll Track */}
          <div
            ref={subtestScrollRef}
            className="flex-1 flex items-center gap-1.5 overflow-x-auto scroll-smooth py-0.5 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {isSandboxMode && (
              <select
                aria-label="Filter Batch QC"
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="h-8 px-2.5 rounded-full text-xs font-semibold bg-surface-muted text-text border border-border cursor-pointer shrink-0 focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="ALL">Semua Batch</option>
                <option value="__NONE__">Tanpa Batch</option>
                {availableBatches.map((batchName) => (
                  <option key={batchName} value={batchName}>
                    Batch: {batchName}
                  </option>
                ))}
              </select>
            )}
            {SUBTEST_FILTER_ITEMS.map((sub) => {
              const isActive = selectedSubtest === sub.id;
              const SubIcon = sub.Icon;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubtestClick(sub.id)}
                  title={sub.fullName}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? "bg-primary text-on-primary shadow-xs border border-primary"
                      : "bg-surface text-text hover:bg-surface-muted border border-border/80 hover:border-primary/40 shadow-2xs"
                  }`}
                >
                  <SubIcon
                    size={14}
                    className={`shrink-0 transition-colors ${
                      isActive ? "text-on-primary" : sub.colorClass
                    }`}
                  />

                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Scroll Arrow */}
          <button
            type="button"
            onClick={() => handleScrollSubtests("right")}
            disabled={!canScrollRight}
            title="Geser subtes ke kanan"
            aria-label="Scroll subtests right"
            className={`w-7 h-7 rounded-full bg-surface border border-border shadow-2xs flex items-center justify-center text-text hover:text-primary transition-all shrink-0 ${
              canScrollRight
                ? "opacity-100 hover:bg-surface-muted cursor-pointer"
                : "opacity-25 cursor-not-allowed pointer-events-none"
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
