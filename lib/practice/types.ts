export type SolutionStep = {
  stepNumber: number;
  category?: string;
  title: string;
  content: string;
};

export type QuestionSolutionData = {
  id: string;
  steps: SolutionStep[];
  staticContent: string | null;
  quickTrick: string | null;
  keyFormula: string | null;
  defaultView: string;
};

export type PracticeQuestionOption = {
  id: string;
  content: string;
  order: number;
};

export type PracticeQuestionSummary = {
  id: string;
  subtest: string;
  difficulty: string;
  type: string;
  points: number;
  topicTitle: string | null;
  subtopicTitle: string | null;
  pattern: string | null;
  batch: string | null;
  narration: string | null;
  content: string;
  imageUrl: string | null;
  options: PracticeQuestionOption[];
  hasSolution: boolean;
  stepsCount: number;
  isPreviouslySkipped?: boolean;
};

export type UserPracticeContext = {
  isPremium: boolean;
  isSandbox: boolean;
  dailyAnsweredCount: number;
  /** Zero denotes unlimited practice for every account. */
  dailyLimit: number;
  totalAnswered: number;
};

export type PracticeFeedResult = UserPracticeContext & {
  questions: PracticeQuestionSummary[];
  availableBatches?: string[];
  sandboxAuthorized?: boolean;
};

export type PracticeEvaluationResult = {
  notFound?: boolean;
  limitReached: boolean;
  answerRequired: boolean;
  isCorrect: boolean;
  correctOptionId: string | null;
  correctAnswerText: string | null;
  solution: QuestionSolutionData | null;
  dailyAnsweredCount: number;
  dailyLimit: number;
  isPremium: boolean;
  totalAnswered: number;
};

export type PracticeHistoryItem = {
  attemptId: string;
  questionId: string;
  subtest: string;
  difficulty: string;
  type: string;
  points: number;
  topicTitle: string | null;
  subtopicTitle: string | null;
  narration: string | null;
  content: string;
  imageUrl: string | null;
  options: Array<{
    id: string;
    content: string;
    order: number;
    isCorrect: boolean;
  }>;
  selectedOptionId: string | null;
  inputText: string | null;
  correctOptionId: string | null;
  correctAnswerText: string | null;
  isCorrect: boolean;
  answeredAt: string;
  solution: QuestionSolutionData | null;
};

export type ApproveSandboxResult = {
  approved: boolean;
  questionId: string;
  status: string;
  target: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  error?: string;
  statusCode?: number;
};
