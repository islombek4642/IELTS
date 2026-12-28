import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { LISTENING_SECTIONS, findSkillSubSection } from "@/data/other-skills";
import { SkillLearningStudio } from "@/components/learn/SkillLearningStudio";

export function generateStaticParams() {
  return LISTENING_SECTIONS.map((s) => ({ slug: s.slug }));
}

async function ListeningPartLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSkillSubSection(LISTENING_SECTIONS, slug);
  if (!section) notFound();
  return <SkillLearningStudio skill="listening" section={section} />;
}

export default function ListeningPartPage({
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
      <ListeningPartLoader params={params} />
    </Suspense>
  );
}

