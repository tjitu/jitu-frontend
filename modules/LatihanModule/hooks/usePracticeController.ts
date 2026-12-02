"use client";
import type { LatihanModuleProps } from "../practice-shared";
import { usePracticeActions } from "./usePracticeActions";
import { usePracticeQuestions } from "./usePracticeQuestions";
import { usePracticeSolutions } from "./usePracticeSolutions";
import { usePracticeState } from "./usePracticeState";

export function usePracticeController({
  forceSandboxMode = false,
}: LatihanModuleProps = {}) {
  const state = usePracticeState({ forceSandboxMode });
  const questions = usePracticeQuestions(state);
  const feed = usePracticeActions({ ...state, ...questions });
  const actions = usePracticeSolutions({ ...state, ...questions, ...feed });
  return { ...state, ...questions, ...feed, ...actions };
}
