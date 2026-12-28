import type { Locale } from "@/lib/i18n/types";

export type LessonStepId =
  | "understand"
  | "intro"
  | "body1"
  | "body2"
  | "conclusion"
  | "full";

export const STEP_ORDER: LessonStepId[] = [
  "understand",
  "intro",
  "body1",
  "body2",
  "conclusion",
  "full",
];

export type ModuleStatus = "completed" | "in_progress" | "locked";
export type LessonStatus = "completed" | "in_progress" | "locked";

export interface LocalizedText {
  uz: string;
  ru: string;
  en: string;
}

export interface ToolkitChunk {
  step: LessonStepId;
  starters: string[];
  structure: string[];
  vocabulary: { term: string; meaning: LocalizedText }[];
}

export interface AiFeedbackCard {
  criterion:
    | "Grammar"
    | "Vocabulary"
    | "Task Response"
    | "Coherence & Cohesion"
    | "Paragraph Structure";
  status: "pass" | "revise";
  sentence: string;
  issuePart: string;
  explanation: LocalizedText;
  guidingQuestion: LocalizedText;
  rewriteTask: LocalizedText;
}

export interface LessonItem {
  slug: string;
  title: LocalizedText;
  topicTag: string;
  prompt: string;
  keyTerms: string[];
  positionOptions: LocalizedText[];
  targetWords: number;
  status: LessonStatus;
  currentStep: LessonStepId;
  sampleFeedback: AiFeedbackCard[];
}

export interface EssayModule {
  id: number;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  status: ModuleStatus;
  masteryPercent: number;
  lessons: LessonItem[];
  toolkit: Record<LessonStepId, ToolkitChunk>;
}

export interface UserProgressProfile {
  streakDays: number;
  targetBand: string;
  completedLessons: number;
  lockedLessons: number;
  totalAttempts: number;
  criteriaScores: {
    key: "taskResponse" | "coherence" | "lexical" | "grammar";
    label: string;
    score: number;
  }[];
  grammarWeaknesses: {
    topic: LocalizedText;
    count: number;
  }[];
  recentAttempts: {
    lessonTitle: string;
    step: LessonStepId;
    date: string;
    status: "passed" | "needs_revision";
  }[];
}

export function pickLocalized(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

