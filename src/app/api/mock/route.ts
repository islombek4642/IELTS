import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { mockTests } from "@/db/schema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const skill = searchParams.get("skill");

  try {
    const query = db
      .select({
        id: mockTests.id,
        slug: mockTests.slug,
        skill: mockTests.skill,
        title: mockTests.title,
        durationMinutes: mockTests.durationMinutes,
        audioUrl: mockTests.audioUrl,
        questionCount: mockTests.questionCount,
        metadata: mockTests.metadata,
      })
      .from(mockTests);

    const rows = skill
      ? await query.where(eq(mockTests.skill, skill)).orderBy(asc(mockTests.slug))
      : await query.orderBy(asc(mockTests.skill), asc(mockTests.slug));

    return NextResponse.json({ tests: rows });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load mock tests" },
      { status: 500 }
    );
  }
}

