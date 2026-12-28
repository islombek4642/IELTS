import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { grammarMistakes, lessonProgress, mockAttempts, writingAttempts } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { TASK2_MODULES } from "@/data/task2-modules";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [progressRows, attempts, mistakes, recentMocks] = await Promise.all([
    db.select().from(lessonProgress).where(eq(lessonProgress.userId, user.id)),
    db
      .select()
      .from(writingAttempts)
      .where(eq(writingAttempts.userId, user.id))
      .orderBy(desc(writingAttempts.createdAt))
      .limit(10),
    db
      .select()
      .from(grammarMistakes)
      .where(eq(grammarMistakes.userId, user.id))
      .orderBy(desc(grammarMistakes.occurrences))
      .limit(5),
    db
      .select()
      .from(mockAttempts)
      .where(eq(mockAttempts.userId, user.id))
      .orderBy(desc(mockAttempts.createdAt))
      .limit(10),
  ]);

  const totalLessons = TASK2_MODULES.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  );
  const completedLessons = progressRows.filter(
    (r) => r.status === "completed"
  ).length;

  const avgCriterion = (key: "taskResponse" | "coherence" | "lexical" | "grammar") => {
    const scored = attempts.filter((a) => a.scores && typeof a.scores[key] === "number");
    if (scored.length === 0) return 0;
    const sum = scored.reduce((acc, a) => acc + (a.scores?.[key] ?? 0), 0);
    return Number((sum / scored.length).toFixed(1));
  };

  return NextResponse.json({
    authenticated: true,
    user: {
      fullName: user.fullName,
      targetBand: user.targetBand,
      streakDays: user.streakDays,
    },
    progress: {
      streakDays: user.streakDays,
      targetBand: user.targetBand,
      completedLessons,
      lockedLessons: Math.max(0, totalLessons - progressRows.length),
      totalAttempts: attempts.length,
      criteriaScores: [
        { key: "taskResponse", label: "Task Response", score: avgCriterion("taskResponse") },
        { key: "coherence", label: "Coherence & Cohesion", score: avgCriterion("coherence") },
        { key: "lexical", label: "Lexical Resource", score: avgCriterion("lexical") },
        { key: "grammar", label: "Grammatical Range & Accuracy", score: avgCriterion("grammar") },
      ],
      grammarWeaknesses: mistakes.map((m) => ({
        topic: m.topicLabel,
        count: m.occurrences,
      })),
      recentAttempts: attempts.map((a) => ({
        lessonTitle: a.lessonSlug,
        step: a.step,
        date: a.createdAt.toISOString().slice(0, 10),
        status: a.passed ? "passed" : "needs_revision",
      })),
      mockAttempts: recentMocks.map((m) => ({
        mockSlug: m.mockSlug,
        skill: m.skill,
        correctCount: m.correctCount,
        totalCount: m.totalCount,
        bandScore: m.bandScore,
        date: m.createdAt.toISOString().slice(0, 10),
      })),
    },
  });
}
