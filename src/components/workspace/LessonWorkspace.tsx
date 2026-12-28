"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronDown, Lock, Maximize2, Minimize2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  pickLocalized,
  type AiFeedbackCard,
  type EssayModule,
  type LessonItem,
  type LessonStepId,
  type ToolkitChunk,
} from "@/types/ielts";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StepStepper } from "./StepStepper";
import { QuestionBreakdown } from "./QuestionBreakdown";
import { WritingEditor } from "./WritingEditor";
import { AiTutorPanel } from "./AiTutorPanel";
import { ToolkitPanel } from "./ToolkitPanel";
import { cn } from "@/lib/utils";

export function LessonWorkspace({
  moduleItem,
  lesson,
}: {
  moduleItem: EssayModule;
  lesson: LessonItem;
}) {
  const { locale, t } = useI18n();
  const [activeStep, setActiveStep] = useState<LessonStepId>(lesson.currentStep);
  const [unlockedStepIndex, setUnlockedStepIndex] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiFeedbackCard[]>([]);
  const [showToolkit, setShowToolkit] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);
  const [showMobileTutor, setShowMobileTutor] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const toggleFocusMode = (next: boolean) => {
    setFocusMode(next);
    document.documentElement.dataset.examFocus = next ? "true" : "false";
    window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: next }));
  };

  useEffect(() => {
    return () => {
      document.documentElement.dataset.examFocus = "false";
      window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: false }));
    };
  }, []);
  const [toolkitChunk, setToolkitChunk] = useState<ToolkitChunk>(
    moduleItem.toolkit[lesson.currentStep]
  );
  const [drafts, setDrafts] = useState<Record<LessonStepId, string>>({
    understand: "",
    intro: "",
    body1: "",
    body2: "",
    conclusion: "",
    full: "",
  });

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (active) setAuthenticated(Boolean(data?.user));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });

    fetch(
      `/api/lesson-progress?moduleSlug=${encodeURIComponent(
        moduleItem.slug
      )}&lessonSlug=${encodeURIComponent(lesson.slug)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            progress?: {
              currentStep?: LessonStepId;
              unlockedStepIndex?: number;
              drafts?: Partial<Record<LessonStepId, string>>;
            } | null;
          } | null
        ) => {
          if (!active || !data?.progress) return;
          if (typeof data.progress.unlockedStepIndex === "number") {
            setUnlockedStepIndex(data.progress.unlockedStepIndex);
          }
          if (data.progress.currentStep) {
            setActiveStep(data.progress.currentStep);
          }
          if (data.progress.drafts) {
            setDrafts((prev) => ({ ...prev, ...data.progress?.drafts }));
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [moduleItem.slug, lesson.slug]);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/knowledge/toolkit?moduleSlug=${encodeURIComponent(
        moduleItem.slug
      )}&step=${encodeURIComponent(activeStep)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { chunk?: ToolkitChunk } | null) => {
        if (active && data?.chunk) {
          setToolkitChunk(data.chunk);
        }
      })
      .catch(() => {
        if (active) setToolkitChunk(moduleItem.toolkit[activeStep]);
      });
    return () => {
      active = false;
    };
  }, [moduleItem, activeStep]);

  const submitForEvaluation = async (submissionText: string) => {
    setEvalError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleSlug: moduleItem.slug,
          lessonSlug: lesson.slug,
          step: activeStep,
          content: submissionText,
          locale,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        feedback?: AiFeedbackCard[];
        unlockedStepIndex?: number;
      };
      if (!res.ok) {
        if (res.status === 401) {
          setEvalError(
            "AI Ustozdan foydalanish va natijani saqlash uchun avval hisobingizga kiring (/login)."
          );
        } else {
          setEvalError(data.message ?? data.error ?? "Evaluation failed");
        }
        setShowMobileTutor(true);
        return;
      }
      if (data.feedback) {
        setFeedback(data.feedback);
      }
      if (typeof data.unlockedStepIndex === "number") {
        setUnlockedStepIndex(data.unlockedStepIndex);
      }
      setShowMobileTutor(true);
    } catch {
      setEvalError("Network error");
      setShowMobileTutor(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssembleFullEssay = () => {
    const assembled = [
      drafts.intro,
      drafts.body1,
      drafts.body2,
      drafts.conclusion,
    ]
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n\n");
    if (assembled) {
      setDrafts((prev) => ({ ...prev, full: assembled }));
    }
  };

  const hasTutorOutput = feedback.length > 0 || Boolean(evalError);
  const showRightColumn = hasTutorOutput || showToolkit;

  const editorArea =
    authenticated === false ? (
      <div className="rounded-2xl border border-border bg-secondary/40 p-6 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-card border border-border">
          <Lock className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-semibold">{t.auth.loginTitle}</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {t.auth.loginSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Button asChild size="sm">
            <Link
              href={`/login?next=/writing/task-2/${moduleItem.slug}/${lesson.slug}`}
            >
              {t.nav.login}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/signup">{t.nav.signup}</Link>
          </Button>
        </div>
      </div>
    ) : activeStep === "understand" ? (
      <QuestionBreakdown
        moduleSlug={moduleItem.slug}
        lesson={lesson}
        onSubmitStep={submitForEvaluation}
        submitting={submitting}
      />
    ) : (
      <div className="space-y-3">
        {activeStep === "full" && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAssembleFullEssay}
            >
              {t.workspace.assembleEssay}
            </Button>
          </div>
        )}
        <WritingEditor
          value={drafts[activeStep]}
          onChange={(next) =>
            setDrafts((prev) => ({ ...prev, [activeStep]: next }))
          }
          onSubmit={() => submitForEvaluation(drafts[activeStep])}
          submitting={submitting}
        />
      </div>
    );

  const tutorArea = (
    <div className="space-y-3">
      {evalError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          {evalError}
        </div>
      )}
      <AiTutorPanel feedback={feedback} />
    </div>
  );

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Top Breadcrumb, Title & On-Demand Toolkit Toggle */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Breadcrumbs
              items={[
                { label: t.nav.dashboard, href: "/dashboard" },
                { label: t.nav.writing, href: "/writing" },
                { label: "Task 2", href: "/writing/task-2" },
                {
                  label: pickLocalized(moduleItem.title, locale),
                  href: `/writing/task-2/${moduleItem.slug}`,
                },
                { label: pickLocalized(lesson.title, locale) },
              ]}
            />
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {pickLocalized(lesson.title, locale)}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={focusMode ? "default" : "outline"}
              size="sm"
              onClick={() => toggleFocusMode(!focusMode)}
            >
              {focusMode ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
              {focusMode
                ? locale === "uz"
                  ? "Fokusdan chiqish"
                  : locale === "ru"
                  ? "Выйти из фокуса"
                  : "Exit focus"
                : locale === "uz"
                ? "Fokus rejimi"
                : locale === "ru"
                ? "Режим фокуса"
                : "Focus mode"}
            </Button>
            <Button
              type="button"
              variant={showToolkit ? "default" : "outline"}
              size="sm"
              onClick={() => setShowToolkit((prev) => !prev)}
            >
              <BookOpen className="h-4 w-4" />
              {t.workspace.tabs.toolkit}
            </Button>
          </div>
        </div>

        {/* Sticky 6-Step Stepper */}
        <div
          className={cn(
            "sticky z-30 rounded-2xl border border-border/80 bg-card/90 backdrop-blur-md px-3 py-2 shadow-xs",
            focusMode ? "top-3" : "top-[58px]"
          )}
        >
          <StepStepper
            activeStep={activeStep}
            onSelectStep={setActiveStep}
            unlockedUpToIndex={unlockedStepIndex}
          />
        </div>

        {/* Main Adaptive Workspace: Focused Single Column until Toolkit or AI Feedback is active */}
        <div
          className={cn(
            "grid gap-6 items-start",
            showRightColumn
              ? "lg:grid-cols-12"
              : "max-w-3xl mx-auto w-full"
          )}
        >
          {/* Focused Task + Editor Column */}
          <div
            className={cn(
              "space-y-4",
              showRightColumn ? "lg:col-span-7" : "w-full"
            )}
          >
            <Card>
              <button
                type="button"
                onClick={() => setShowPrompt((prev) => !prev)}
                className="w-full text-left cursor-pointer"
              >
                <CardHeader className="py-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
                      {t.workspace.questionPrompt}
                    </CardTitle>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform duration-200",
                        showPrompt && "rotate-180"
                      )}
                    />
                  </div>
                </CardHeader>
              </button>
              {showPrompt && (
                <CardContent className="pt-0 text-sm sm:text-base leading-relaxed">
                  {lesson.prompt}
                </CardContent>
              )}
            </Card>

            <Card>
              <CardContent className="pt-5 sm:pt-6">{editorArea}</CardContent>
            </Card>
          </div>

          {/* Right Panel (Only shown when Toolkit is toggled OR AI Tutor returned feedback) */}
          {showRightColumn && (
            <div className="hidden lg:block lg:col-span-5 space-y-5">
              <AnimatePresence>
                {showToolkit && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ToolkitPanel chunk={toolkitChunk} />
                  </motion.div>
                )}
              </AnimatePresence>

              {hasTutorOutput && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  {tutorArea}
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Mobile On-Demand Drawer for Toolkit / AI Tutor */}
        <AnimatePresence>
          {(showToolkit || (showMobileTutor && hasTutorOutput)) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden space-y-4 rounded-[24px] border border-border bg-card p-4 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {showToolkit ? t.workspace.tabs.toolkit : t.workspace.tabs.tutor}
                </span>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setShowToolkit(false);
                    setShowMobileTutor(false);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {showToolkit ? (
                <ToolkitPanel chunk={toolkitChunk} />
              ) : (
                tutorArea
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
