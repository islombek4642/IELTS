import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  grammarMistakes,
  lessonProgress,
  users,
  writingAttempts,
} from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { countWords } from "@/data/task2-modules";
import { resolveTask2Lesson } from "@/lib/writing/task2-db";
import { STEP_ORDER, type LessonStepId } from "@/types/ielts";
import { getScopedToolkit } from "@/lib/rag/toolkit";
import {
  evaluateWritingStep,
  MissingGeminiKeyError,
} from "@/lib/ai/evaluator";
import type { Locale } from "@/lib/i18n/types";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    moduleSlug?: string;
    lessonSlug?: string;
    step?: LessonStepId;
    content?: string;
    locale?: Locale;
  };

  const moduleSlug = body.moduleSlug ?? "";
  const lessonSlug = body.lessonSlug ?? "";
  const step = body.step ?? "understand";
  const content = body.content?.trim() ?? "";
  const locale = body.locale ?? "uz";

  const found = await resolveTask2Lesson(moduleSlug, lessonSlug);
  if (!found) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const stepIndex = STEP_ORDER.indexOf(step);
  if (stepIndex === -1) {
    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  }

  if (!content) {
    return NextResponse.json(
      { error: "Submission text cannot be empty" },
      { status: 400 }
    );
  }

  const [progressRow] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.moduleSlug, moduleSlug),
        eq(lessonProgress.lessonSlug, lessonSlug)
      )
    )
    .limit(1);

  const unlockedStepIndex = progressRow?.unlockedStepIndex ?? 0;

  // Backend Mastery-Lock enforcement
  if (stepIndex > unlockedStepIndex) {
    return NextResponse.json(
      { error: "Step is locked. Complete previous steps first." },
      { status: 403 }
    );
  }

  const previousAttempts = await db
    .select()
    .from(writingAttempts)
    .where(
      and(
        eq(writingAttempts.userId, user.id),
        eq(writingAttempts.moduleSlug, moduleSlug),
        eq(writingAttempts.lessonSlug, lessonSlug),
        eq(writingAttempts.step, step)
      )
    );

  const recurringRows = await db
    .select()
    .from(grammarMistakes)
    .where(eq(grammarMistakes.userId, user.id))
    .limit(5);

  const { chunk } = await getScopedToolkit(moduleSlug, step);

  try {
    const evaluation = await evaluateWritingStep({
      prompt: found.lesson.prompt,
      moduleSlug,
      step,
      studentText: content,
      locale,
      attemptCount: previousAttempts.length,
      recurringMistakes: recurringRows.map((r) => r.topicKey),
      toolkit: chunk,
    });

    const wordCount = countWords(content);

    await db.insert(writingAttempts).values({
      userId: user.id,
      moduleSlug,
      lessonSlug,
      step,
      content,
      wordCount,
      passed: evaluation.passed,
      scores: evaluation.scores,
      feedback: evaluation.feedback,
    });

    for (const w of evaluation.detectedWeaknesses) {
      await db
        .insert(grammarMistakes)
        .values({
          userId: user.id,
          topicKey: w.topicKey,
          topicLabel: { uz: w.uz, ru: w.ru, en: w.en },
          occurrences: 1,
        })
        .onConflictDoUpdate({
          target: [grammarMistakes.userId, grammarMistakes.topicKey],
          set: {
            occurrences: sql`${grammarMistakes.occurrences} + 1`,
            lastSeenAt: new Date(),
          },
        });
    }

    const nextUnlockedIndex = evaluation.passed
      ? Math.min(STEP_ORDER.length - 1, Math.max(unlockedStepIndex, stepIndex + 1))
      : unlockedStepIndex;
    const isCompleted = evaluation.passed && step === "full";
    const nextStep = STEP_ORDER[nextUnlockedIndex];

    await db
      .insert(lessonProgress)
      .values({
        userId: user.id,
        moduleSlug,
        lessonSlug,
        currentStep: nextStep,
        unlockedStepIndex: nextUnlockedIndex,
        status: isCompleted ? "completed" : "in_progress",
        drafts: { ...(progressRow?.drafts ?? {}), [step]: content },
      })
      .onConflictDoUpdate({
        target: [
          lessonProgress.userId,
          lessonProgress.moduleSlug,
          lessonProgress.lessonSlug,
        ],
        set: {
          currentStep: nextStep,
          unlockedStepIndex: nextUnlockedIndex,
          status: isCompleted ? "completed" : "in_progress",
          drafts: { ...(progressRow?.drafts ?? {}), [step]: content },
          updatedAt: new Date(),
        },
      });

    if (evaluation.passed) {
      await db
        .update(users)
        .set({
          streakDays: sql`GREATEST(${users.streakDays}, 1)`,
          lastPracticeDate: new Date(),
        })
        .where(eq(users.id, user.id));
    }

    return NextResponse.json({
      ...evaluation,
      unlockedStepIndex: nextUnlockedIndex,
      nextStep,
      completed: isCompleted,
    });
  } catch (error) {
    if (error instanceof MissingGeminiKeyError) {
      return NextResponse.json(
        {
          error: "GEMINI_API_KEY_MISSING",
          message:
            "GEMINI_API_KEY .env.local faylida kiritilmagan. Kalitni qo‘shgach AI Ustoz ishga tushadi.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Evaluation failed",
      },
      { status: 500 }
    );
  }
}

