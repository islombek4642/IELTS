import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { knowledgeChunks, learningDrills, learningPrompts } from "@/db/schema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const skill = searchParams.get("skill") ?? "";
  const slug = searchParams.get("slug") ?? "";

  try {
    if (skill === "listening" || skill === "reading") {
      const drills = await db
        .select({
          id: learningDrills.id,
          skill: learningDrills.skill,
          moduleSlug: learningDrills.moduleSlug,
          title: learningDrills.title,
          sourceMockSlug: learningDrills.sourceMockSlug,
          audioUrl: learningDrills.audioUrl,
          passageHtml: learningDrills.passageHtml,
          questionsHtml: learningDrills.questionsHtml,
          questionCount: learningDrills.questionCount,
        })
        .from(learningDrills)
        .where(
          and(
            eq(learningDrills.skill, skill),
            eq(learningDrills.moduleSlug, slug)
          )
        )
        .limit(15);

      return NextResponse.json({ drills, prompts: [], toolkitChunks: [] });
    }

    if (skill === "writing-task-1") {
      let prompts = await db
        .select()
        .from(learningPrompts)
        .where(
          and(
            eq(learningPrompts.skill, "writing"),
            eq(learningPrompts.taskType, "task-1"),
            eq(learningPrompts.moduleSlug, slug)
          )
        )
        .limit(10);

      if (prompts.length === 0) {
        prompts = await db
          .select()
          .from(learningPrompts)
          .where(
            and(
              eq(learningPrompts.skill, "writing"),
              eq(learningPrompts.taskType, "task-1")
            )
          )
          .limit(6);
      }

      return NextResponse.json({ drills: [], prompts, toolkitChunks: [] });
    }

    if (skill === "speaking") {
      const targetModule = slug === "part-1" ? "general" : slug;
      const toolkitChunks = await db
        .select()
        .from(knowledgeChunks)
        .where(
          and(
            eq(knowledgeChunks.skill, "speaking"),
            eq(knowledgeChunks.moduleSlug, targetModule)
          )
        )
        .limit(20);

      return NextResponse.json({ drills: [], prompts: [], toolkitChunks });
    }

    return NextResponse.json({ drills: [], prompts: [], toolkitChunks: [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load learning data" },
      { status: 500 }
    );
  }
}
