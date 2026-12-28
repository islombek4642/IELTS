import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  WRITING_TASK1_SECTIONS,
  findSkillSubSection,
} from "@/data/other-skills";
import { SkillLearningStudio } from "@/components/learn/SkillLearningStudio";

export function generateStaticParams() {
  return WRITING_TASK1_SECTIONS.map((s) => ({ slug: s.slug }));
}

async function Task1TypeLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSkillSubSection(WRITING_TASK1_SECTIONS, slug);
  if (!section) notFound();
  return <SkillLearningStudio skill="writing-task-1" section={section} />;
}

export default function WritingTask1TypePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <Task1TypeLoader params={params} />
    </Suspense>
  );
}

