"use client";
import type { QuestionSolutionData } from "@/lib/practice-store";
import {
  IconLBE,
  IconLBI,
  IconPBM,
  IconPK,
  IconPM,
  IconPPU,
  IconPU,
} from "@/modules/TryoutDetailModule/components/SubtestIcons";
import { Layers } from "lucide-react";
import React from "react";

export const SUBTEST_FILTER_ITEMS: Array<{
  id: string;
  label: string;
  fullName: string;
  Icon: React.ComponentType<{ className?: string; size?: number }>;
  colorClass: string;
}> = [
  {
    id: "ALL",
    label: "Semua Subtes",
    fullName: "Semua Subtes Campuran",
    Icon: Layers,
    colorClass: "text-blue-600",
  },
  {
    id: "PENALARAN_UMUM",
    label: "PU",
    fullName: "Penalaran Umum",
    Icon: IconPU,
    colorClass: "text-blue-600",
  },
  {
    id: "PENGETAHUAN_KUANTITATIF",
    label: "PK",
    fullName: "Pengetahuan Kuantitatif",
    Icon: IconPK,
    colorClass: "text-emerald-600",
  },
  {
    id: "PENALARAN_MATEMATIKA",
    label: "PM",
    fullName: "Penalaran Matematika",
    Icon: IconPM,
    colorClass: "text-purple-600",
  },
  {
    id: "PEMAHAMAN_BACAAN_MENULIS",
    label: "PBM",
    fullName: "Pemahaman Bacaan & Menulis",
    Icon: IconPBM,
    colorClass: "text-cyan-600",
  },
  {
    id: "PENGETAHUAN_PEMAHAMAN_UMUM",
    label: "PPU",
    fullName: "Pengetahuan & Pemahaman Umum",
    Icon: IconPPU,
    colorClass: "text-amber-600",
  },
  {
    id: "LITERASI_INDONESIA",
    label: "LBI",
    fullName: "Literasi Bahasa Indonesia",
    Icon: IconLBI,
    colorClass: "text-rose-600",
  },
  {
    id: "LITERASI_INGGRIS",
    label: "LBE",
    fullName: "Literasi Bahasa Inggris",
    Icon: IconLBE,
    colorClass: "text-indigo-600",
  },
];

export const SUBTESTS = SUBTEST_FILTER_ITEMS;

export const DIFFICULTIES = [
  { id: "ALL", label: "Semua Level" },
  {
    id: "EASY",
    label: "Mudah",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  {
    id: "MEDIUM",
    label: "Sedang",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  {
    id: "HARD",
    label: "Sulit",
    color: "text-rose-700 bg-rose-50 border-rose-200",
  },
];

export const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export const SANDBOX_TOKEN_STORAGE_KEY = "jitu_sandbox_preview_token";

export interface QuestionAttempt {
  selectedOptionId: string | null;
  inputText?: string | null;
  isCorrect: boolean;
  correctOptionId: string | null;
  correctAnswerText?: string | null;
  solution: QuestionSolutionData | null;
  isRevealOnly?: boolean;
}

export interface LatihanModuleProps {
  forceSandboxMode?: boolean;
}
