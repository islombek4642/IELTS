import { NextResponse } from "next/server";
import { getScopedToolkit } from "@/lib/rag/toolkit";
import type { LessonStepId } from "@/types/ielts";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const moduleSlug = searchParams.get("moduleSlug") ?? "agree-disagree";
  const step = (searchParams.get("step") ?? "intro") as LessonStepId;

  const data = await getScopedToolkit(moduleSlug, step);
  return NextResponse.json(data);
}

