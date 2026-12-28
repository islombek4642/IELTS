"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowUpRight,
  Clock,
  Headphones,
  Search,
  Volume2,
  BookOpen,
  PenTool,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface MockSummary {
  id: string;
  slug: string;
  skill: string;
  title: string;
  durationMinutes: number;
  audioUrl: string | null;
  questionCount: number;
}

const SKILL_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  listening: { label: "Listening Full Mock", icon: Headphones },
  reading: { label: "Reading Full Mock", icon: BookOpen },
  writing: { label: "Writing Full Mock", icon: PenTool },
};

export default function MockSkillCatalogPage() {
  const params = useParams<{ skill: string }>();
  const skill = params?.skill ?? "listening";
  const { t } = useI18n();

  const [tests, setTests] = useState<MockSummary[]>([]);
  const [loadedSkill, setLoadedSkill] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const loading = loadedSkill !== skill;

  useEffect(() => {
    let active = true;
    fetch(`/api/mock?skill=${encodeURIComponent(skill)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) {
          setTests(Array.isArray(data.tests) ? data.tests : []);
          setLoadedSkill(skill);
        }
      })
      .catch(() => {
        if (active) setLoadedSkill(skill);
      });
    return () => {
      active = false;
    };
  }, [skill]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tests;
    return tests.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q)
    );
  }, [tests, search]);

  const meta = SKILL_META[skill] ?? {
    label: `${skill.toUpperCase()} Mock`,
    icon: BookOpen,
  };
  const Icon = meta.icon;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Breadcrumbs
              items={[
                { label: t.nav.dashboard, href: "/dashboard" },
                { label: t.nav.mock, href: "/mock" },
                { label: meta.label },
              ]}
            />
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary">
                <Icon className="h-4 w-4" />
              </span>
              <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
                {meta.label}
              </h1>
              <Badge variant="secondary">
                {tests.length} {t.mock.testsCount}
              </Badge>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.mock.searchPlaceholder}
              className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-foreground/40"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-border bg-card/60"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              {t.mock.noTestsFound}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <Link
                key={item.id}
                href={`/mock/${skill}/${item.slug}`}
                className="group rounded-2xl border border-border bg-card p-4 transition-all hover:border-foreground/30 hover:bg-secondary/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-2 text-sm font-medium leading-snug">
                    {item.title}
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5">
                    <Clock className="h-3 w-3" />
                    {item.durationMinutes} {t.mock.minShort}
                  </span>
                  <span className="rounded-md bg-secondary px-2 py-0.5">
                    {item.questionCount}{" "}
                    {skill === "writing" ? t.mock.tasksUnit : t.mock.questionsUnit}
                  </span>
                  {skill === "listening" && item.audioUrl && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-emerald-600 dark:text-emerald-400">
                      <Volume2 className="h-3 w-3" />
                      Audio
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

