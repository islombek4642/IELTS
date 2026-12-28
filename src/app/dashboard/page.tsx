"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { ArrowSwap } from "@/components/ui/ArrowSwap";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  Flame,
  Headphones,
  Mic,
  PenTool,
  Target,
} from "lucide-react";

export default function DashboardPage() {
  const { t } = useI18n();
  const [loaded, setLoaded] = useState(false);
  const [userSummary, setUserSummary] = useState({
    fullName: t.brand.name,
    streakDays: 0,
    targetBand: "7.5",
  });

  useEffect(() => {
    let active = true;
    fetch("/api/progress")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            user?: { fullName: string; streakDays: number; targetBand: string };
          } | null
        ) => {
          if (active && data?.user) {
            setUserSummary(data.user);
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const sections = [
    {
      href: "/listening",
      title: t.dashboard.skills.listeningTitle,
      desc: t.dashboard.skills.listeningDesc,
      icon: Headphones,
      active: true,
    },
    {
      href: "/reading",
      title: t.dashboard.skills.readingTitle,
      desc: t.dashboard.skills.readingDesc,
      icon: BookOpen,
      active: true,
    },
    {
      href: "/writing",
      title: t.dashboard.skills.writingTitle,
      desc: t.dashboard.skills.writingDesc,
      icon: PenTool,
      active: true,
    },
    {
      href: "/speaking",
      title: t.dashboard.skills.speakingTitle,
      desc: t.dashboard.skills.speakingDesc,
      icon: Mic,
      active: true,
    },
  ];

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Editorial Hero Banner */}
        <div className="rounded-[28px] border border-border/90 bg-gradient-to-br from-[#faf8f4] via-[#f0e8dc] to-[#e4d9ca] dark:from-[#1d1b18] dark:via-[#181614] dark:to-[#241f1a] p-6 sm:p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between shadow-[0_12px_40px_rgb(27,26,24,0.05)]">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              {t.dashboard.greeting}
            </p>
            {!loaded ? (
              <div className="space-y-2.5 py-1">
                <div className="h-9 w-56 rounded-xl bg-foreground/10 animate-pulse" />
                <div className="flex gap-2.5">
                  <div className="h-7 w-32 rounded-full bg-foreground/10 animate-pulse" />
                  <div className="h-7 w-28 rounded-full bg-foreground/10 animate-pulse" />
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2"
              >
                <h1 className="text-3xl font-medium tracking-tight">
                  <span className="font-serif italic text-[var(--warm-bronze)]">
                    {userSummary.fullName}
                  </span>
                </h1>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Badge variant="outline" className="bg-card/80 py-1 px-3">
                    <Flame className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    {t.dashboard.streak}: {userSummary.streakDays} {t.dashboard.days}
                  </Badge>
                  <Badge variant="outline" className="bg-card/80 py-1 px-3">
                    <Target className="h-3.5 w-3.5 text-[var(--warm-bronze)]" />
                    {t.dashboard.targetBand}: {userSummary.targetBand}
                  </Badge>
                </div>
              </motion.div>
            )}
          </div>

          <Link
            href="/progress"
            prefetch={false}
            className="group inline-flex items-center justify-between gap-3 rounded-full bg-primary pl-5 pr-2 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-150 w-full sm:w-auto"
          >
            <span>{t.nav.progress}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground text-primary">
              <ArrowSwap />
            </span>
          </Link>
        </div>

        {/* 4 IELTS Sections Bento */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-medium tracking-tight">
              {t.dashboard.sectionsTitle}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t.dashboard.sectionsSubtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <Link key={section.href} href={section.href} className="group block">
                  <Card className="h-full transition-all group-hover:border-foreground/30">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-foreground">
                          <Icon className="h-5 w-5" />
                        </span>
                        <Badge variant={section.active ? "success" : "secondary"}>
                          {section.active
                            ? t.dashboard.statusActive
                            : t.dashboard.statusSoon}
                        </Badge>
                      </div>
                      <CardTitle className="mt-4 text-xl">{section.title}</CardTitle>
                      <CardDescription>{section.desc}</CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {t.dashboard.openSection}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </CardFooter>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Full Mock Exam Entry Card */}
        <Link href="/mock" className="group block">
          <Card className="transition-all group-hover:border-foreground/30">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                  <ClipboardCheck className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-lg">{t.mock.title}</CardTitle>
                  <CardDescription>{t.mock.subtitle}</CardDescription>
                </div>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </AppShell>
  );
}
