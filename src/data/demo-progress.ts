import type { UserProgressProfile } from "@/types/ielts";

export const DEMO_PROGRESS: UserProgressProfile = {
  streakDays: 5,
  targetBand: "7.5",
  completedLessons: 1,
  lockedLessons: 16,
  totalAttempts: 9,
  criteriaScores: [
    { key: "taskResponse", label: "Task Response", score: 6.5 },
    { key: "coherence", label: "Coherence & Cohesion", score: 6.5 },
    { key: "lexical", label: "Lexical Resource", score: 7.0 },
    { key: "grammar", label: "Grammatical Range & Accuracy", score: 6.0 },
  ],
  grammarWeaknesses: [
    {
      topic: {
        uz: "Subject-Verb Agreement (Ega-kesim moslashuvi)",
        ru: "Согласование подлежащего и сказуемого",
        en: "Subject-Verb Agreement",
      },
      count: 4,
    },
    {
      topic: {
        uz: "Articles (a / an / the)",
        ru: "Артикли (a / an / the)",
        en: "Article Usage (a / an / the)",
      },
      count: 3,
    },
    {
      topic: {
        uz: "Complex Sentences (Although / Whereas)",
        ru: "Сложноподчинённые предложения",
        en: "Subordinating Conjunctions",
      },
      count: 2,
    },
  ],
  recentAttempts: [
    {
      lessonTitle: "Remote Work & Productivity",
      step: "intro",
      date: "2026-12-26",
      status: "needs_revision",
    },
    {
      lessonTitle: "Remote Work & Productivity",
      step: "understand",
      date: "2026-12-26",
      status: "passed",
    },
  ],
};

