import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { READING_SECTIONS, findSkillSubSection } from "@/data/other-skills";
import { SkillLearningStudio } from "@/components/learn/SkillLearningStudio";

export function generateStaticParams() {
  return READING_SECTIONS.map((s) => ({ slug: s.slug }));
}

async function ReadingPassageLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSkillSubSection(READING_SECTIONS, slug);
  if (!section) notFound();
  return <SkillLearningStudio skill="reading" section={section} />;
}

export default function ReadingPassagePage({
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
      <ReadingPassageLoader params={params} />
    </Suspense>
  );
}

