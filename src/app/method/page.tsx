"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  ClipboardCheck,
  Headphones,
  Lock,
  Mic,
  PenTool,
  ShieldCheck,
  Target,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Badge } from "@/components/ui/badge";
import { ArrowSwap } from "@/components/ui/ArrowSwap";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const METHOD_COPY = {
  uz: {
    skillsTitle: "4 ta IELTS bo‘limi bo‘yicha o‘qitish tizimi",
    skillsSubtitle:
      "Avval har bir savol turini alohida mashq qiling, so‘ng to‘liq vaqtli Full Mock imtihonda bilimingizni sinang.",
    stage1: "1-bosqich: Savol turlarini o‘rganish",
    stage1Desc:
      "Har bir bo‘lim kichik ko‘nikmalarga ajratilgan: Listening va Reading da savol turlari bo‘yicha mashqlar, Writing da paragrafma-paragraf AI nazorati, Speaking da esa Tense-Timeline tuzilmasi.",
    stage2: "2-bosqich: To‘liq Imtihon (Full Mock)",
    stage2Desc:
      "Haqiqiy IELTS vaqti (32/60 daqiqa) va fokus rejimida ortiqcha chalg‘ituvchilarsiz to‘liq test topshirish va rasmiy mezonlar bo‘yicha Band Score olish.",
  },
  ru: {
    skillsTitle: "Система обучения по всем 4 разделам IELTS",
    skillsSubtitle:
      "Сначала отработайте каждый тип заданий отдельно, затем проверьте себя в полноформатном Full Mock экзамене.",
    stage1: "Этап 1: Изучение типов заданий",
    stage1Desc:
      "Каждый раздел разбит на микро-навыки: в Listening и Reading — разбор типов вопросов, в Writing — пошаговый контроль AI по абзацам, в Speaking — структура Tense-Timeline.",
    stage2: "Этап 2: Полный экзамен (Full Mock)",
    stage2Desc:
      "Сдача полного теста с реальным таймером (32/60 минут) в режиме фокуса без отвлекающих элементов и расчёт Band Score по официальным критериям.",
  },
  en: {
    skillsTitle: "4-Skill IELTS Training System",
    skillsSubtitle:
      "Master each question type individually first, then test yourself under real exam timing in Full Mock mode.",
    stage1: "Stage 1: Question-Type Mastery",
    stage1Desc:
      "Each section is broken down into focused drills: question-type strategies in Listening & Reading, step-by-step AI coaching in Writing, and Tense-Timeline structure in Speaking.",
    stage2: "Stage 2: Full Timed Mock Exam",
    stage2Desc:
      "Take complete timed exams (32/60 minutes) in distraction-free focus mode with official IELTS Band Score conversion and detailed review.",
  },
} as const;

export default function MethodPage() {
  const { locale, t } = useI18n();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const copy = METHOD_COPY[locale];

  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (active) setIsAuthenticated(Boolean(data?.user));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const skillGuides = [
    {
      href: "/listening",
      icon: Headphones,
      title: t.dashboard.skills.listeningTitle,
      desc: t.dashboard.skills.listeningDesc,
    },
    {
      href: "/reading",
      icon: BookOpen,
      title: t.dashboard.skills.readingTitle,
      desc: t.dashboard.skills.readingDesc,
    },
    {
      href: "/writing",
      icon: PenTool,
      title: t.dashboard.skills.writingTitle,
      desc: t.dashboard.skills.writingDesc,
    },
    {
      href: "/speaking",
      icon: Mic,
      title: t.dashboard.skills.speakingTitle,
      desc: t.dashboard.skills.speakingDesc,
    },
  ];

  return (
    <main className="flex-1 space-y-10 py-2 sm:py-4">
      <section className="rounded-3xl border border-border bg-card p-6 sm:p-10 space-y-4">
        <Badge variant="outline" className="bg-card/80">
          {t.nav.method}
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          {t.landing.philosophyTitle}
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          {copy.skillsSubtitle}
        </p>
        <div className="pt-2">
          <Link
            href={isAuthenticated ? "/dashboard" : "/onboarding"}
            className="group inline-flex items-center gap-3 rounded-full bg-primary pl-5 pr-2 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-150"
          >
            <span>{isAuthenticated ? t.nav.dashboard : t.landing.ctaPrimary}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground text-primary">
              <ArrowSwap />
            </span>
          </Link>
        </div>
      </section>

      {/* 3 Core Principles */}
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <CardTitle>{t.landing.philosophyCards.noGhostwritingTitle}</CardTitle>
            <CardDescription>
              {t.landing.philosophyCards.noGhostwritingDesc}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <Lock className="h-5 w-5" />
            </div>
            <CardTitle>{t.landing.philosophyCards.masteryLockTitle}</CardTitle>
            <CardDescription>
              {t.landing.philosophyCards.masteryLockDesc}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <Target className="h-5 w-5" />
            </div>
            <CardTitle>{t.landing.philosophyCards.realCriteriaTitle}</CardTitle>
            <CardDescription>
              {t.landing.philosophyCards.realCriteriaDesc}
            </CardDescription>
          </CardHeader>
        </Card>
      </section>

      {/* 2-Stage Learning + Mock Flow */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle>{copy.stage1}</CardTitle>
            <CardDescription>{copy.stage1Desc}</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <CardTitle>{copy.stage2}</CardTitle>
            <CardDescription>{copy.stage2Desc}</CardDescription>
          </CardHeader>
        </Card>
      </section>

      {/* All 4 IELTS Skills */}
      <section className="space-y-4 pb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {copy.skillsTitle}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillGuides.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full transition-colors group-hover:border-foreground/30">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>{item.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
