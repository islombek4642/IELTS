import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import type { LessonStepId } from "@/types/ielts";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, progress: null });
  }

  const { searchParams } = new URL(req.url);
  const moduleSlug = searchParams.get("moduleSlug");
  const lessonSlug = searchParams.get("lessonSlug");

  if (!moduleSlug || !lessonSlug) {
    return NextResponse.json(
      { error: "moduleSlug and lessonSlug are required" },
      { status: 400 }
    );
  }

  const [row] = await db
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

  return NextResponse.json({ authenticated: true, progress: row ?? null });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  const body = (await req.json()) as {
    moduleSlug?: string;
    lessonSlug?: string;
    currentStep?: LessonStepId;
    drafts?: Partial<Record<LessonStepId, string>>;
  };

  if (!body.moduleSlug || !body.lessonSlug) {
    return NextResponse.json(
      { error: "moduleSlug and lessonSlug are required" },
      { status: 400 }
    );
  }

  await db
    .insert(lessonProgress)
    .values({
      userId: user.id,
      moduleSlug: body.moduleSlug,
      lessonSlug: body.lessonSlug,
      currentStep: body.currentStep ?? "understand",
      drafts: body.drafts ?? {},
      status: "in_progress",
    })
    .onConflictDoUpdate({
      target: [
        lessonProgress.userId,
        lessonProgress.moduleSlug,
        lessonProgress.lessonSlug,
      ],
      set: {
        currentStep: body.currentStep ?? "understand",
        drafts: body.drafts ?? {},
        updatedAt: new Date(),
      },
    });

  return NextResponse.json({ ok: true, persisted: true });
}

