import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { TASK2_MODULES } from "@/data/task2-modules";
import type { LessonStatus, LessonStepId, ModuleStatus } from "@/types/ielts";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, modules: null });
  }

  const rows = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, user.id));

  const rowMap = new Map<string, typeof rows[number]>();
  for (const r of rows) {
    rowMap.set(`${r.moduleSlug}:${r.lessonSlug}`, r);
  }

  let previousModuleCompleted = true;

  const modules = TASK2_MODULES.map((mod, modIdx) => {
    const moduleUnlocked = modIdx === 0 || previousModuleCompleted;
    let previousLessonCompleted = true;
    let totalScore = 0;

    const lessons = mod.lessons.map((lesson, lessonIdx) => {
      const dbRow = rowMap.get(`${mod.slug}:${lesson.slug}`);
      let status: LessonStatus = "locked";
      let currentStep: LessonStepId = "understand";

      if (dbRow) {
        status = dbRow.status === "completed" ? "completed" : "in_progress";
        currentStep = dbRow.currentStep;
        totalScore +=
          dbRow.status === "completed"
            ? 100
            : Math.round(((dbRow.unlockedStepIndex ?? 0) / 5) * 100);
      } else if (moduleUnlocked && (lessonIdx === 0 || previousLessonCompleted)) {
        status = "in_progress";
      }

      previousLessonCompleted = status === "completed";

      return {
        slug: lesson.slug,
        status,
        currentStep,
      };
    });

    const allLessonsCompleted = lessons.every((l) => l.status === "completed");
    previousModuleCompleted = allLessonsCompleted;

    const masteryPercent = Math.round(totalScore / mod.lessons.length);
    const status: ModuleStatus = allLessonsCompleted
      ? "completed"
      : moduleUnlocked
      ? "in_progress"
      : "locked";

    return {
      slug: mod.slug,
      status,
      masteryPercent,
      lessons,
    };
  });

  return NextResponse.json({ authenticated: true, modules });
}

