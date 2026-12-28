"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  PlayCircle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  pickLocalized,
  type EssayModule,
  type LessonItem,
  type LessonStatus,
} from "@/types/ielts";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ModuleLessonsView({
  mod,
  extraLessons = [],
}: {
  mod: EssayModule;
  extraLessons?: LessonItem[];
}) {
  const { locale, t } = useI18n();
  const [lessonStatusMap, setLessonStatusMap] = useState<
    Record<string, LessonStatus>
  >({});

  useEffect(() => {
    let active = true;
    fetch("/api/writing/task-2/status")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            modules?: {
              slug: string;
              lessons: { slug: string; status: LessonStatus }[];
            }[] | null;
          } | null
        ) => {
          if (!active || !data?.modules) return;
          const found = data.modules.find((m) => m.slug === mod.slug);
          if (!found) return;
          const map: Record<string, LessonStatus> = {};
          for (const l of found.lessons) {
            map[l.slug] = l.status;
          }
          setLessonStatusMap(map);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mod.slug]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Breadcrumbs
            items={[
              { label: t.nav.dashboard, href: "/dashboard" },
              { label: t.nav.writing, href: "/writing" },
              { label: "Task 2", href: "/writing/task-2" },
              { label: pickLocalized(mod.title, locale) },
            ]}
          />
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {pickLocalized(mod.title, locale)}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {pickLocalized(mod.description, locale)}
          </p>
        </div>

        <div className="space-y-3">
          {mod.lessons.map((lesson) => {
            const status = lessonStatusMap[lesson.slug] ?? lesson.status;
            const isLocked = status === "locked";
            const isCompleted = status === "completed";

            return (
              <Card
                key={lesson.slug}
                className={!isLocked ? "border-primary/40" : "opacity-90"}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline">{lesson.topicTag}</Badge>
                    <Badge
                      variant={
                        isCompleted
                          ? "success"
                          : !isLocked
                          ? "default"
                          : "secondary"
                      }
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : !isLocked ? (
                        <PlayCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {isCompleted
                        ? t.writing.statusCompleted
                        : !isLocked
                        ? t.writing.statusInProgress
                        : t.writing.statusLocked}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2 text-lg">
                    {pickLocalized(lesson.title, locale)}
                  </CardTitle>
                  <CardDescription className="text-foreground/80">
                    {lesson.prompt}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs text-muted-foreground">
                    {t.writing.targetWords}: ~{lesson.targetWords}{" "}
                    {t.workspace.wordCount.toLowerCase()}
                  </span>
                  <Button
                    size="sm"
                    variant={!isLocked ? "default" : "outline"}
                    disabled={isLocked}
                    asChild={!isLocked}
                  >
                    {isLocked ? (
                      <span>
                        <Lock className="h-3.5 w-3.5" />
                        {t.writing.statusLocked}
                      </span>
                    ) : (
                      <Link href={`/writing/task-2/${mod.slug}/${lesson.slug}`}>
                        {t.writing.continueLesson}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {extraLessons.length > 0 && (
          <div className="space-y-3 pt-4">
            <h2 className="text-lg font-medium tracking-tight">
              {locale === "uz"
                ? "Qo‘shimcha imtihon savollari (Bazadan)"
                : locale === "ru"
                ? "Дополнительные экзаменационные темы (из базы)"
                : "Additional Exam Prompts (from DB)"}
            </h2>
            {extraLessons.map((lesson) => {
              const status = lessonStatusMap[lesson.slug] ?? "in_progress";
              const isCompleted = status === "completed";
              return (
                <Card key={lesson.slug} className="transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="outline">{lesson.topicTag}</Badge>
                      <Badge variant={isCompleted ? "success" : "secondary"}>
                        {isCompleted
                          ? t.writing.statusCompleted
                          : t.writing.statusInProgress}
                      </Badge>
                    </div>
                    <CardTitle className="mt-2 text-lg">
                      {pickLocalized(lesson.title, locale)}
                    </CardTitle>
                    <CardDescription className="text-foreground/80 leading-relaxed">
                      {lesson.prompt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs text-muted-foreground">
                      {t.writing.targetWords}: ~{lesson.targetWords}{" "}
                      {t.workspace.wordCount.toLowerCase()}
                    </span>
                    <Button size="sm" asChild>
                      <Link href={`/writing/task-2/${mod.slug}/${lesson.slug}`}>
                        {t.writing.continueLesson}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
