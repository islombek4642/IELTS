"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

export function FeaturedSkillsCarousel() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = [
    {
      title: t.dashboard.skills.listeningTitle,
      desc: t.dashboard.skills.listeningDesc,
      href: "/listening",
      active: true,
    },
    {
      title: t.dashboard.skills.readingTitle,
      desc: t.dashboard.skills.readingDesc,
      href: "/reading",
      active: true,
    },
    {
      title: t.dashboard.skills.writingTitle,
      desc: t.dashboard.skills.writingDesc,
      href: "/writing",
      active: true,
    },
    {
      title: t.dashboard.skills.speakingTitle,
      desc: t.dashboard.skills.speakingDesc,
      href: "/speaking",
      active: true,
    },
  ];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index];
  const goPrev = () =>
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: EASE }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="h-full rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="rounded-full text-[10px] uppercase tracking-wider"
          >
            4-Skill System
          </Badge>
          <Badge variant={current.active ? "success" : "outline"} className="text-[10px]">
            {current.active ? t.dashboard.statusActive : t.dashboard.statusSoon}
          </Badge>
        </div>
        <span className="text-xs font-mono text-muted-foreground">
          0{index + 1} / 0{slides.length}
        </span>
      </div>

      <div className="min-h-[84px] flex flex-col justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.href}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <Link
              href={current.href}
              prefetch={false}
              className="group inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight hover:text-[var(--warm-bronze)] transition-colors"
            >
              <span>{current.title}</span>
              <ArrowUpRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {current.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5" aria-label="Skills carousel">
          {slides.map((slide, i) => (
            <button
              key={slide.href}
              type="button"
              aria-label={slide.title}
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                i === index
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-border hover:bg-muted-foreground/50"
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous skill"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary active:scale-[0.92] transition-[transform,background-color] duration-150 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next skill"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.92] transition-[transform,opacity] duration-150 cursor-pointer"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

