import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { learningPrompts } from "@/db/schema";
import { getLessonBySlug, getModuleBySlug } from "@/data/task2-modules";
import type { EssayModule, LessonItem } from "@/types/ielts";

function buildDbLesson(
  row: typeof learningPrompts.$inferSelect,
  templateModule: EssayModule
): LessonItem {
  const firstLesson = templateModule.lessons[0];
  const words = row.promptText
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 5)
    .slice(0, 4);

  return {
    slug: `db-${row.id.slice(0, 8)}`,
    title: {
      uz: row.title,
      ru: row.title,
      en: row.title,
    },
    topicTag: "Exam Bank",
    prompt: row.promptText,
    keyTerms: words.length > 0 ? words : firstLesson?.keyTerms ?? [],
    positionOptions: firstLesson?.positionOptions ?? [],
    targetWords: 250,
    status: "in_progress",
    currentStep: "understand",
    sampleFeedback: [],
  };
}

export async function getDbLessonsForModule(
  moduleSlug: string
): Promise<LessonItem[]> {
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return [];

  const rows = await db
    .select()
    .from(learningPrompts)
    .where(
      and(
        eq(learningPrompts.skill, "writing"),
        eq(learningPrompts.taskType, "task-2"),
        eq(learningPrompts.moduleSlug, moduleSlug)
      )
    );

  return rows.map((r) => buildDbLesson(r, mod));
}

export async function resolveTask2Lesson(
  moduleSlug: string,
  lessonSlug: string
): Promise<{ module: EssayModule; lesson: LessonItem } | null> {
  const staticFound = getLessonBySlug(moduleSlug, lessonSlug);
  if (staticFound) return staticFound;

  if (!lessonSlug.startsWith("db-")) return null;
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return null;

  const prefix = lessonSlug.slice(3);
  const rows = await db
    .select()
    .from(learningPrompts)
    .where(
      and(
        eq(learningPrompts.skill, "writing"),
        eq(learningPrompts.taskType, "task-2"),
        eq(learningPrompts.moduleSlug, moduleSlug)
      )
    );

  const match = rows.find((r) => r.id.startsWith(prefix));
  if (!match) return null;

  return {
    module: mod,
    lesson: buildDbLesson(match, mod),
  };
}
