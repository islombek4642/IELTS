import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { TASK2_MODULES } from "@/data/task2-modules";
import { resolveTask2Lesson } from "@/lib/writing/task2-db";
import { LessonWorkspace } from "@/components/workspace/LessonWorkspace";

export function generateStaticParams() {
  return TASK2_MODULES.flatMap((m) =>
    m.lessons.map((l) => ({
      moduleSlug: m.slug,
      lessonSlug: l.slug,
    }))
  );
}

async function LessonWorkspaceLoader({
  params,
}: {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
}) {
  const { moduleSlug, lessonSlug } = await params;
  const found = await resolveTask2Lesson(moduleSlug, lessonSlug);

  if (!found) {
    notFound();
  }

  return <LessonWorkspace moduleItem={found.module} lesson={found.lesson} />;
}

export default function LessonWorkspacePage({
  params,
}: {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <LessonWorkspaceLoader params={params} />
    </Suspense>
  );
}
