import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { TASK2_MODULES, getModuleBySlug } from "@/data/task2-modules";
import { getDbLessonsForModule } from "@/lib/writing/task2-db";
import { ModuleLessonsView } from "@/components/writing/ModuleLessonsView";

export function generateStaticParams() {
  return TASK2_MODULES.map((m) => ({ moduleSlug: m.slug }));
}

async function ModuleLessonsLoader({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const mod = getModuleBySlug(moduleSlug);

  if (!mod) {
    notFound();
  }

  const extraLessons = await getDbLessonsForModule(moduleSlug);
  return <ModuleLessonsView mod={mod} extraLessons={extraLessons} />;
}

export default function ModuleLessonsPage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <ModuleLessonsLoader params={params} />
    </Suspense>
  );
}
