"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Globe,
  Headphones,
  Layers,
  Lock,
  Mic,
  PenTool,
  Play,
  ShieldCheck,
  Target,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { ArrowSwap } from "@/components/ui/ArrowSwap";
import { Badge } from "@/components/ui/badge";
import { CountUpNumber } from "@/components/landing/CountUpNumber";
import { FeaturedSkillsCarousel } from "@/components/landing/FeaturedSkillsCarousel";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const EASE = [0.22, 1, 0.36, 1] as const;

const heroContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE },
  },
};

export default function LandingPage() {
  const { t } = useI18n();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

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

  const skillCards = [
    {
      title: t.dashboard.skills.listeningTitle,
      desc: t.dashboard.skills.listeningDesc,
      icon: Headphones,
      active: true,
      href: "/listening",
    },
    {
      title: t.dashboard.skills.readingTitle,
      desc: t.dashboard.skills.readingDesc,
      icon: BookOpen,
      active: true,
      href: "/reading",
    },
    {
      title: t.dashboard.skills.writingTitle,
      desc: t.dashboard.skills.writingDesc,
      icon: PenTool,
      active: true,
      href: "/writing",
    },
    {
      title: t.dashboard.skills.speakingTitle,
      desc: t.dashboard.skills.speakingDesc,
      icon: Mic,
      active: true,
      href: "/speaking",
    },
  ];

  const philosophyCards = [
    {
      icon: ShieldCheck,
      title: t.landing.philosophyCards.noGhostwritingTitle,
      desc: t.landing.philosophyCards.noGhostwritingDesc,
    },
    {
      icon: Lock,
      title: t.landing.philosophyCards.masteryLockTitle,
      desc: t.landing.philosophyCards.masteryLockDesc,
    },
    {
      icon: Target,
      title: t.landing.philosophyCards.realCriteriaTitle,
      desc: t.landing.philosophyCards.realCriteriaDesc,
    },
  ];

  return (
    <main className="flex-1 space-y-10">
        {/* Clean Editorial Hero */}
        <section className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-xs">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="flex flex-col justify-between gap-8"
          >
            <div className="max-w-2xl space-y-4">
              <motion.p
                variants={heroItem}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
              >
                LISTENING · READING · WRITING · SPEAKING
              </motion.p>

              <motion.h1
                variants={heroItem}
                className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1]"
              >
                {t.brand.name} — {t.landing.heroTitle}
              </motion.h1>

              <motion.p
                variants={heroItem}
                className="max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed"
              >
                {t.landing.heroSubtitle}
              </motion.p>

              <motion.div
                variants={heroItem}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href={isAuthenticated ? "/dashboard" : "/onboarding"}
                  prefetch={false}
                  className="group inline-flex items-center gap-3 rounded-full bg-primary pl-5 pr-2 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90 active:scale-[0.97] transition-[transform,opacity] duration-150"
                >
                  <span>{isAuthenticated ? t.nav.dashboard : t.landing.ctaPrimary}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-foreground text-primary">
                    <ArrowSwap />
                  </span>
                </Link>

                <Link
                  href={isAuthenticated ? "/mock" : "/dashboard"}
                  prefetch={false}
                  className="inline-flex items-center gap-2.5 rounded-full border border-border bg-secondary/60 px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary active:scale-[0.97] transition-[transform,background-color] duration-150"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Play className="h-3 w-3 fill-current" />
                  </span>
                  <span>{isAuthenticated ? t.nav.mock : t.landing.ctaSecondary}</span>
                </Link>
              </motion.div>
            </div>

            {/* Bottom Row: Carousel + Compact Stats */}
            <motion.div
              variants={heroItem}
              className="grid gap-4 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <FeaturedSkillsCarousel />
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-border bg-secondary/35 p-5 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                  <p className="text-2xl font-semibold tracking-tight">
                    <CountUpNumber to={4} />
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {t.dashboard.sectionsTitle}
                  </p>
                </div>
                <div className="h-10 w-[1px] bg-border" />
                <div className="space-y-1">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <p className="text-2xl font-semibold tracking-tight">
                    <CountUpNumber to={9.0} decimals={1} />
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Band Criteria
                  </p>
                </div>
                <div className="h-10 w-[1px] bg-border" />
                <div className="space-y-1">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <p className="text-2xl font-semibold tracking-tight">
                    <CountUpNumber to={3} />
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    UZ · RU · EN
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 4 Skills Bento Grid (Scroll Reveal) */}
        <section id="skills" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {t.landing.skillsTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.landing.skillsSubtitle}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {skillCards.map((skill, idx) => {
              const Icon = skill.icon;
              return (
                <motion.div
                  key={skill.href}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.05,
                    ease: EASE,
                  }}
                >
                  <Link href={skill.href} prefetch={false} className="group block h-full">
                    <Card className="h-full transition-colors group-hover:border-foreground/30">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground transition-transform duration-200 group-hover:scale-105">
                            <Icon className="h-4 w-4" />
                          </span>
                          <Badge
                            variant={skill.active ? "success" : "secondary"}
                          >
                            {skill.active
                              ? t.dashboard.statusActive
                              : t.dashboard.statusSoon}
                          </Badge>
                        </div>
                        <CardTitle className="mt-4">{skill.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {skill.desc}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Philosophy Section (Scroll Reveal) */}
        <section id="philosophy" className="space-y-5 pb-8 scroll-mt-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.landing.philosophyTitle}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {philosophyCards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: EASE,
                  }}
                >
                  <Card className="h-full">
                    <CardHeader>
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription>{item.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        <SiteFooter />
      </main>
  );
}
