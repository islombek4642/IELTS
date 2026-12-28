import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { SPEAKING_SECTIONS, findSkillSubSection } from "@/data/other-skills";
import { SkillLearningStudio } from "@/components/learn/SkillLearningStudio";

export function generateStaticParams() {
  return SPEAKING_SECTIONS.map((s) => ({ slug: s.slug }));
}

async function SpeakingPartLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSkillSubSection(SPEAKING_SECTIONS, slug);
  if (!section) notFound();
  return <SkillLearningStudio skill="speaking" section={section} />;
}

export default function SpeakingPartPage({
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
      <SpeakingPartLoader params={params} />
    </Suspense>
  );
}

