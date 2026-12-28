"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  History,
  Lock,
  Repeat,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized } from "@/types/ielts";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { UserProgressProfile } from "@/types/ielts";

interface MockAttemptSummary {
  mockSlug: string;
  skill: string;
  correctCount: number;
  totalCount: number;
  bandScore: string;
  date: string;
}

interface ExtendedProgress extends UserProgressProfile {
  mockAttempts?: MockAttemptSummary[];
}

const EMPTY_PROGRESS: ExtendedProgress = {
  streakDays: 0,
  targetBand: "7.5",
  completedLessons: 0,
  lockedLessons: 17,
  totalAttempts: 0,
  criteriaScores: [
    { key: "taskResponse", label: "Task Response", score: 0 },
    { key: "coherence", label: "Coherence & Cohesion", score: 0 },
    { key: "lexical", label: "Lexical Resource", score: 0 },
    { key: "grammar", label: "Grammatical Range & Accuracy", score: 0 },
  ],
  grammarWeaknesses: [],
  recentAttempts: [],
  mockAttempts: [],
};

export default function ProgressPage() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [progress, setProgress] = useState<ExtendedProgress>(EMPTY_PROGRESS);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/progress")
      .then(async (res) => {
        if (res.status === 401) {
          if (active) {
            setAuthorized(false);
            router.replace("/login?next=/progress");
          }
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data: { progress?: ExtendedProgress } | null) => {
        if (active && data?.progress) {
          setAuthorized(true);
          setProgress(data.progress);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  if (authorized !== true) {
    return (
      <AppShell>
        <div className="py-12 text-center text-sm text-muted-foreground">
          ...
        </div>
      </AppShell>
    );
  }

  const stats = [
    {
      label: t.progress.completedLessons,
      value: progress.completedLessons,
      icon: CheckCircle2,
      color: "text-emerald-500",
    },
    {
      label: t.progress.lockedLessons,
      value: progress.lockedLessons,
      icon: Lock,
      color: "text-muted-foreground",
    },
    {
      label: t.progress.totalAttempts,
      value: progress.totalAttempts,
      icon: Repeat,
      color: "text-primary",
    },
    {
      label: t.progress.streak,
      value: `${progress.streakDays} ${t.dashboard.days}`,
      icon: Flame,
      color: "text-amber-500",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Breadcrumbs
            items={[
              { label: t.nav.dashboard, href: "/dashboard" },
              { label: t.nav.progress },
            ]}
          />
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.progress.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.progress.subtitle}
          </p>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground leading-snug">
                      {stat.label}
                    </span>
                    <Icon className={`h-4 w-4 shrink-0 ${stat.color}`} />
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* IELTS Criteria Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>{t.progress.criteriaTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {progress.criteriaScores.map((c) => (
                <div key={c.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{c.label}</span>
                    <span className="font-semibold text-primary">
                      Band {c.score.toFixed(1)}
                    </span>
                  </div>
                  <Progress value={(c.score / 9) * 100} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recurring Grammar Weaknesses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                {t.progress.weaknessesTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {progress.grammarWeaknesses.map((w) => (
                <div
                  key={w.topic.en}
                  className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm"
                >
                  <span>{pickLocalized(w.topic, locale)}</span>
                  <Badge variant="warning">{w.count}x</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Full Mock Attempts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              {t.nav.mock}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(progress.mockAttempts ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {locale === "uz"
                  ? "Hali Full Mock imtihoni topshirilmagan."
                  : locale === "ru"
                  ? "Вы ещё не сдавали Full Mock экзамены."
                  : "No Full Mock exams completed yet."}
              </p>
            ) : (
              (progress.mockAttempts ?? []).map((m, i) => (
                <div
                  key={`${m.mockSlug}-${i}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium uppercase text-xs text-muted-foreground">
                      {m.skill}
                    </p>
                    <p className="font-medium">{m.mockSlug}</p>
                    <p className="text-xs text-muted-foreground">
                      {m.skill !== "writing" ? `${m.correctCount}/${m.totalCount} · ` : ""}
                      {m.date}
                    </p>
                  </div>
                  <Badge variant="success">Band {m.bandScore}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Writing Attempts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              {t.progress.historyTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {progress.recentAttempts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {locale === "uz"
                  ? "Hali Writing mashqlari topshirilmagan."
                  : locale === "ru"
                  ? "Попыток Writing пока нет."
                  : "No Writing attempts recorded yet."}
              </p>
            ) : (
              progress.recentAttempts.map((attempt, i) => (
                <div
                  key={`${attempt.lessonTitle}-${i}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{attempt.lessonTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.workspace.steps[attempt.step]} · {attempt.date}
                    </p>
                  </div>
                  <Badge
                    variant={
                      attempt.status === "passed" ? "success" : "warning"
                    }
                  >
                    {attempt.status === "passed" ? "Passed" : "Needs Revision"}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

