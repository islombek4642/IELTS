import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { mockTests } from "@/db/schema";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    const [test] = await db
      .select({
        id: mockTests.id,
        slug: mockTests.slug,
        skill: mockTests.skill,
        title: mockTests.title,
        durationMinutes: mockTests.durationMinutes,
        audioUrl: mockTests.audioUrl,
        sections: mockTests.sections,
        questionCount: mockTests.questionCount,
        metadata: mockTests.metadata,
      })
      .from(mockTests)
      .where(eq(mockTests.slug, slug))
      .limit(1);

    if (!test) {
      return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
    }

    return NextResponse.json({ test });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load mock test" },
      { status: 500 }
    );
  }
}

