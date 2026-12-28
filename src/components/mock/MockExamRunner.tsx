"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  LogOut,
  PenTool,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Volume2,
  XCircle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MockSection {
  partNumber: number;
  title: string;
  instruction?: string;
  passageHtml?: string;
  questionsHtml?: string;
  promptText?: string;
  imageUrl?: string | null;
}

interface MockTestDetail {
  id: string;
  slug: string;
  skill: "listening" | "reading" | "writing";
  title: string;
  durationMinutes: number;
  audioUrl: string | null;
  sections: MockSection[];
  questionCount: number;
}

interface ObjectiveBreakdownItem {
  key: string;
  questionNumber: string;
  userAnswer: string;
  expected: string;
  isCorrect: boolean;
}

interface ObjectiveResult {
  skill: "listening" | "reading";
  correctCount: number;
  totalCount: number;
  bandScore: number;
  breakdown: ObjectiveBreakdownItem[];
}

interface WritingResult {
  skill: "writing";
  evaluation: {
    overallBand: number;
    task1Band: number;
    task2Band: number;
    task1Feedback: string;
    task2Feedback: string;
    strengths: string[];
    improvements: string[];
  };
}

type ExamPhase = "ready" | "running" | "finished";

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function MockExamRunner({
  skill,
  slug,
}: {
  skill: string;
  slug: string;
}) {
  const { locale, t } = useI18n();
  const [test, setTest] = useState<MockTestDetail | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loading = loadedSlug !== slug;

  const [phase, setPhase] = useState<ExamPhase>("ready");
  const [activePart, setActivePart] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(3600);

  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [task1Text, setTask1Text] = useState("");
  const [task2Text, setTask2Text] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<"exit" | "finish" | null>(null);
  const [result, setResult] = useState<ObjectiveResult | WritingResult | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "correct" | "wrong">("all");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const questionsContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedDrag, setSelectedDrag] = useState<{ value: string; label: string } | null>(null);

  const stopAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // ignore media reset errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/mock/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Test topilmadi");
        return r.json();
      })
      .then((data) => {
        if (!active) return;
        const loaded: MockTestDetail = data.test;
        setTest(loaded);
        setSecondsLeft((loaded.durationMinutes || 60) * 60);
        setLoadedSlug(slug);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
        setLoadedSlug(slug);
      });
    return () => {
      active = false;
      stopAudio();
    };
  }, [slug, stopAudio]);

  const handleSubmit = useCallback(async () => {
    if (!test || submitting) return;
    stopAudio();
    setConfirmAction(null);
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`/api/mock/${encodeURIComponent(test.slug)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          task1Text,
          task2Text,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Tekshirishda xatolik yuz berdi");
      }
      setResult(data);
      setPhase("finished");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setSubmitting(false);
    }
  }, [answers, locale, stopAudio, submitting, task1Text, task2Text, test]);

  // Hide global site navigation (AppHeader, FloatingLeftRail, MobileBottomNav) during active exam
  useEffect(() => {
    const active = phase === "running";
    document.documentElement.dataset.examFocus = active ? "true" : "false";
    window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: active }));
    return () => {
      document.documentElement.dataset.examFocus = "false";
      window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: false }));
    };
  }, [phase]);

  // Countdown timer active only while running
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Auto-stop audio and submit when timer hits 0
  useEffect(() => {
    if (phase === "running" && secondsLeft === 0) {
      const id = window.setTimeout(() => {
        stopAudio();
        void handleSubmit();
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [phase, secondsLeft, stopAudio, handleSubmit]);

  const getDragMeta = (el: HTMLElement) => {
    const label = (el.textContent || "").trim();
    const explicit =
      el.dataset.optionId ||
      el.dataset.value ||
      el.dataset.heading ||
      el.dataset.word;
    const value = explicit || label;
    return { value, label: label || value };
  };

  const getDropKey = (zone: HTMLElement) => {
    if (zone.dataset.question) return zone.dataset.question;
    if (zone.dataset.questionId) return `q${zone.dataset.questionId}`;
    if (zone.dataset.qStart) return `q${zone.dataset.qStart}`;
    if (zone.dataset.q) return zone.dataset.q;
    if (zone.id) return zone.id;
    if (zone.dataset.paragraph) {
      if (!zone.dataset.qNum) {
        const m = (zone.textContent || "").trim().match(/^\d+/);
        if (m) zone.dataset.qNum = m[0];
      }
      return zone.dataset.qNum || zone.dataset.paragraph;
    }
    return "";
  };

  // Restore saved inputs when switching tabs in Listening/Reading
  useEffect(() => {
    if (phase !== "running") return;
    const container = questionsContainerRef.current;
    if (!container) return;

    const inputs = container.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input, select, textarea");

    inputs.forEach((el) => {
      const key = el.name || el.id;
      if (!key) return;
      const saved = answers[key];
      if (saved === undefined) return;

      if (el instanceof HTMLInputElement && el.type === "radio") {
        el.checked = el.value === saved;
      } else if (el instanceof HTMLInputElement && el.type === "checkbox") {
        const arr = Array.isArray(saved) ? saved : [saved];
        el.checked = arr.includes(el.value);
      } else {
        el.value = Array.isArray(saved) ? saved[0] ?? "" : saved;
      }
    });

    // Also sync drop-zone placeholders with saved answers
    const dropZones = container.querySelectorAll<HTMLElement>(
      ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
    );
    dropZones.forEach((zone) => {
      const key = getDropKey(zone);
      if (!key) return;
      const qNum =
        zone.dataset.qNum ||
        zone.dataset.questionId ||
        zone.dataset.qStart ||
        zone.dataset.placeholder ||
        key.replace(/^q/i, "");
      const saved = answers[key] ?? answers[`q${qNum}`] ?? answers[qNum];
      if (saved && String(saved).trim()) {
        zone.classList.add("filled");
        zone.textContent = `${String(saved)}  ×`;
      } else {
        zone.classList.remove("filled");
        zone.textContent = qNum || "—";
      }
    });

    // Sync drag-item availability per question group (single-use vs "more than once")
    const dragItems = container.querySelectorAll<HTMLElement>(
      '.drag-item, .heading-drag-item, .drag-heading, .draggable-option, [draggable="true"]'
    );
    dragItems.forEach((item) => {
      const group =
        item.closest<HTMLElement>(".question, .q-group, .drag-drop-container, .matching-container") ??
        container;
      const reusable = /more\s+than\s+once/i.test(group.textContent || "");
      let groupZones = group.querySelectorAll<HTMLElement>(
        ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
      );
      if (groupZones.length === 0) {
        groupZones = container.querySelectorAll<HTMLElement>(
          ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
        );
      }
      const meta = getDragMeta(item);
      let usedCount = 0;
      groupZones.forEach((z) => {
        const zKey = getDropKey(z);
        const zNum = z.dataset.questionId || zKey.replace(/^q/i, "");
        const val = answers[zKey] ?? answers[`q${zNum}`] ?? answers[zNum];
        if (val && String(val) === meta.value) usedCount++;
      });

      item.classList.remove("is-used", "is-reused");
      item.removeAttribute("data-used-count");

      if (usedCount > 0) {
        if (reusable) {
          item.classList.add("is-reused");
          item.setAttribute("data-used-count", String(usedCount));
        } else {
          item.classList.add("is-used");
        }
      }
    });
  }, [activePart, phase, test, answers]);

  const handleContainerDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const dragEl = target?.closest<HTMLElement>(
      '.drag-item, .heading-drag-item, .drag-heading, .draggable-option, [draggable="true"]'
    );
    if (!dragEl || dragEl.classList.contains("is-used")) return;
    const meta = getDragMeta(dragEl);
    e.dataTransfer.setData("text/plain", JSON.stringify(meta));
    setSelectedDrag(meta);
  };

  const handleContainerDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const zone = target?.closest<HTMLElement>(
      ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
    );
    if (zone) {
      e.preventDefault();
    }
  };

  const handleContainerDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const zone = target?.closest<HTMLElement>(
      ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
    );
    if (!zone) return;
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/plain");
    let meta = selectedDrag;
    if (raw) {
      try {
        meta = JSON.parse(raw);
      } catch {
        meta = { value: raw, label: raw };
      }
    }
    const key = getDropKey(zone);
    if (!key || !meta) return;
    setAnswers((prev) => ({ ...prev, [key]: meta.value }));
    setSelectedDrag(null);
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    if (!target) return;

    // Allow clicking anywhere inside a table cell that holds a single radio/checkbox
    const td = target.closest<HTMLTableCellElement>("td");
    if (
      td &&
      !(target instanceof HTMLInputElement) &&
      !target.closest("label")
    ) {
      const cellInputs = td.querySelectorAll<HTMLInputElement>(
        'input[type="radio"], input[type="checkbox"]'
      );
      if (cellInputs.length === 1) {
        cellInputs[0].click();
        return;
      }
    }

    const dragEl = target.closest<HTMLElement>(
      '.drag-item, .heading-drag-item, .drag-heading, .draggable-option, [draggable="true"]'
    );
    if (dragEl && !dragEl.classList.contains("is-used")) {
      const container = questionsContainerRef.current;
      container
        ?.querySelectorAll(".is-selected")
        .forEach((n) => n.classList.remove("is-selected"));
      const meta = getDragMeta(dragEl);
      if (selectedDrag?.value === meta.value) {
        setSelectedDrag(null);
      } else {
        dragEl.classList.add("is-selected");
        setSelectedDrag(meta);
      }
      return;
    }

    const zone = target.closest<HTMLElement>(
      ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
    );
    if (zone) {
      const key = getDropKey(zone);
      if (!key) return;
      if (selectedDrag) {
        setAnswers((prev) => ({ ...prev, [key]: selectedDrag.value }));
        questionsContainerRef.current
          ?.querySelectorAll(".is-selected")
          .forEach((n) => n.classList.remove("is-selected"));
        setSelectedDrag(null);
      } else if (answers[key]) {
        setAnswers((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    }
  };

  const handleQuestionInput = (e: React.FormEvent<HTMLDivElement>) => {
    const target = e.target;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      )
    ) {
      return;
    }

    const key = target.name || target.id;
    if (!key) return;

    if (target instanceof HTMLInputElement && target.type === "checkbox") {
      const container = questionsContainerRef.current;
      const rangeMatch = key.match(/(\d+)[_-](\d+)/);
      const maxSelect = rangeMatch
        ? Math.max(1, Number(rangeMatch[2]) - Number(rangeMatch[1]) + 1)
        : 3;
      const checkedEls = container
        ? [...container.querySelectorAll<HTMLInputElement>(`input[name="${key}"]:checked`)]
        : [];
      if (checkedEls.length > maxSelect) {
        target.checked = false;
        return;
      }
      setAnswers((prev) => ({
        ...prev,
        [key]: checkedEls.map((n) => n.value),
      }));
      return;
    }

    setAnswers((prev) => ({ ...prev, [key]: target.value }));
  };

  const handleStartExam = () => {
    if (!test) return;
    setAnswers({});
    setTask1Text("");
    setTask2Text("");
    setResult(null);
    setSubmitError(null);
    setActivePart(0);
    setSecondsLeft((test.durationMinutes || 60) * 60);
    setPhase("running");
  };

  const handleExitExam = () => {
    stopAudio();
    setConfirmAction(null);
    setPhase("ready");
  };

  const filteredBreakdown = useMemo(() => {
    if (!result || result.skill === "writing") return [];
    if (reviewFilter === "correct") return result.breakdown.filter((r) => r.isCorrect);
    if (reviewFilter === "wrong") return result.breakdown.filter((r) => !r.isCorrect);
    return result.breakdown;
  }, [result, reviewFilter]);

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl space-y-4 py-8">
          <div className="h-14 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </AppShell>
    );
  }

  if (error || !test) {
    return (
      <AppShell>
        <Card className="mx-auto max-w-lg">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="text-sm text-destructive">{error || t.mock.notFound}</p>
            <Button asChild variant="outline">
              <Link href={`/mock/${skill}`}>
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                {t.mock.back}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  // 1. PRE-START BRIEFING SCREEN
  if (phase === "ready") {
    const SkillIcon =
      test.skill === "listening"
        ? Headphones
        : test.skill === "reading"
        ? BookOpen
        : PenTool;

    return (
      <AppShell>
        <div className="mx-auto max-w-2xl space-y-5">
          <Breadcrumbs
            items={[
              { label: t.nav.mock, href: "/mock" },
              { label: skill.toUpperCase(), href: `/mock/${skill}` },
              { label: test.title },
            ]}
          />

          <Card>
            <CardHeader className="space-y-3 pb-4">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                  <SkillIcon className="h-5 w-5" />
                </span>
                <Badge variant="secondary" className="uppercase">
                  {test.skill} Mock
                </Badge>
              </div>
              <CardTitle className="text-2xl">{test.title}</CardTitle>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5" />
                  {test.durationMinutes} {t.mock.minutes}
                </span>
                <span className="rounded-lg bg-secondary px-2.5 py-1">
                  {test.questionCount}{" "}
                  {test.skill === "writing" ? t.mock.tasksUnit : t.mock.questionsUnit}
                </span>
                {test.skill === "listening" && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1">
                    <Volume2 className="h-3.5 w-3.5" />
                    {test.audioUrl ? t.mock.audioReady : t.mock.audioMissing}
                  </span>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="rounded-xl border border-border bg-secondary/35 p-4 text-sm text-muted-foreground space-y-2">
                <div className="flex items-center gap-2 font-medium text-foreground">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  {t.mock.rulesTitle}
                </div>
                <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed">
                  <li>{t.mock.rule1}</li>
                  <li>
                    {test.skill === "listening"
                      ? t.mock.ruleListening
                      : test.skill === "reading"
                      ? t.mock.ruleReading
                      : t.mock.ruleWriting}
                  </li>
                  <li>{t.mock.rule3}</li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button asChild variant="outline">
                  <Link href={`/mock/${skill}`}>
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    {t.mock.testsList}
                  </Link>
                </Button>
                <Button onClick={handleStartExam} size="lg">
                  <Play className="mr-1.5 h-4 w-4" />
                  {t.mock.startExam}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  // 2. FINISHED / RESULTS SCREEN
  if (phase === "finished" && result) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Breadcrumbs
                items={[
                  { label: t.nav.mock, href: "/mock" },
                  { label: skill.toUpperCase(), href: `/mock/${skill}` },
                  { label: test.title },
                ]}
              />
              <h1 className="text-2xl font-medium tracking-tight">
                {test.title} — {t.mock.resultTitle}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleStartExam}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                {t.mock.retake}
              </Button>
              <Button asChild size="sm">
                <Link href={`/mock/${skill}`}>{t.mock.otherTests}</Link>
              </Button>
            </div>
          </div>

          {result.skill !== "writing" ? (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-xl">
                      {t.mock.correctAnswers}: {result.correctCount} / {result.totalCount}
                    </CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.mock.estimatedBand}
                    </p>
                  </div>
                  <Badge variant="success" className="px-4 py-1.5 text-base font-semibold">
                    Band {result.bandScore.toFixed(1)}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(["all", "correct", "wrong"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setReviewFilter(f)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        reviewFilter === f
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {f === "all"
                        ? t.mock.filterAll
                        : f === "correct"
                        ? t.mock.filterCorrect
                        : t.mock.filterWrong}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div className="max-h-[480px] overflow-auto rounded-xl border border-border">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-secondary text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">{t.mock.colYourAnswer}</th>
                        <th className="px-3 py-2">{t.mock.colCorrectAnswer}</th>
                        <th className="px-3 py-2 text-right">{t.mock.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredBreakdown.map((row) => (
                        <tr key={row.key}>
                          <td className="px-3 py-2 font-mono text-xs">{row.questionNumber}</td>
                          <td className="px-3 py-2">{row.userAnswer || "—"}</td>
                          <td className="px-3 py-2 font-medium">{row.expected}</td>
                          <td className="px-3 py-2 text-right">
                            {row.isCorrect ? (
                              <CheckCircle2 className="inline h-4 w-4 text-emerald-500" />
                            ) : (
                              <XCircle className="inline h-4 w-4 text-destructive" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-xl">{t.mock.writingAiTitle}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Task 1: {result.evaluation.task1Band}</Badge>
                    <Badge variant="secondary">Task 2: {result.evaluation.task2Band}</Badge>
                    <Badge variant="success" className="px-3 py-1 text-sm font-semibold">
                      Overall: {result.evaluation.overallBand}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-border bg-secondary/30 p-4">
                    <h3 className="mb-1.5 font-semibold">{t.mock.task1Analysis}</h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {result.evaluation.task1Feedback}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary/30 p-4">
                    <h3 className="mb-1.5 font-semibold">{t.mock.task2Analysis}</h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {result.evaluation.task2Feedback}
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="mb-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                      {t.mock.strengths}
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                      {result.evaluation.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-1.5 font-medium text-amber-600 dark:text-amber-400">
                      {t.mock.improvements}
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                      {result.evaluation.improvements.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </AppShell>
    );
  }

  // 3. DISTRACTION-FREE RUNNING EXAM MODE (No AppShell navbar/sidebar/footer)
  const currentSection = test.sections[activePart] ?? test.sections[0];
  const answeredCount = Object.values(answers).filter((v) =>
    Array.isArray(v) ? v.length > 0 : String(v).trim().length > 0
  ).length;
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Minimal Sticky Exam Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmAction("exit")}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.mock.exit}
            </button>
            <span className="hidden text-sm font-medium sm:inline">{test.title}</span>
          </div>

          {/* Part / Passage / Task Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {test.sections.map((sec, idx) => (
              <button
                key={sec.partNumber}
                type="button"
                onClick={() => setActivePart(idx)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  activePart === idx
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {test.skill === "reading"
                  ? `Passage ${sec.partNumber}`
                  : test.skill === "writing"
                  ? `Task ${sec.partNumber}`
                  : `Part ${sec.partNumber}`}
              </button>
            ))}
          </div>

          {/* Timer + Submit */}
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                isLowTime
                  ? "border-destructive/50 bg-destructive/10 text-destructive"
                  : "border-border bg-secondary/50"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatSeconds(secondsLeft)}</span>
            </div>

            {test.skill !== "writing" && (
              <Badge variant="secondary" className="hidden px-2.5 py-1 text-xs sm:inline-flex">
                {answeredCount}/{test.questionCount}
              </Badge>
            )}

            <Button
              size="sm"
              onClick={() => setConfirmAction("finish")}
              disabled={submitting}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" />
              {submitting ? t.mock.checking : t.mock.finish}
            </Button>
          </div>
        </div>
      </header>

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-sm shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {confirmAction === "exit"
                  ? t.mock.confirmExitTitle
                  : t.mock.confirmFinishTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>
                {confirmAction === "exit"
                  ? t.mock.confirmExitDesc
                  : t.mock.confirmFinishDesc}
              </p>
              <div className="flex items-center justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmAction(null)}
                >
                  {t.mock.cancel}
                </Button>
                <Button
                  size="sm"
                  variant={confirmAction === "exit" ? "destructive" : "default"}
                  onClick={
                    confirmAction === "exit" ? handleExitExam : () => void handleSubmit()
                  }
                >
                  {confirmAction === "exit"
                    ? t.mock.confirmExitBtn
                    : t.mock.confirmFinishBtn}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-4 sm:px-6">
        {submitError && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
            {submitError}
          </div>
        )}

        {/* Listening Audio Bar */}
        {test.skill === "listening" && (
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
            {test.audioUrl ? (
              <>
                <div className="flex flex-1 items-center gap-2.5">
                  <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <audio
                    ref={audioRef}
                    controls
                    autoPlay
                    src={test.audioUrl}
                    className="h-9 w-full"
                  />
                </div>
                <div className="flex items-center gap-1">
                  {[0.75, 1, 1.25, 1.5].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(rate);
                        if (audioRef.current) audioRef.current.playbackRate = rate;
                      }}
                      className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                        playbackRate === rate
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                {t.mock.noAudioAttached}
              </p>
            )}
          </div>
        )}

        {test.skill === "listening" && currentSection && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{currentSection.title}</CardTitle>
              {currentSection.instruction && (
                <p className="text-xs text-muted-foreground">{currentSection.instruction}</p>
              )}
            </CardHeader>
            <CardContent>
              <div
                ref={questionsContainerRef}
                onInput={handleQuestionInput}
                onChange={handleQuestionInput}
                onDragStart={handleContainerDragStart}
                onDragOver={handleContainerDragOver}
                onDrop={handleContainerDrop}
                onClick={handleContainerClick}
                className="mock-html-content"
                dangerouslySetInnerHTML={{ __html: currentSection.questionsHtml ?? "" }}
              />
            </CardContent>
          </Card>
        )}

        {test.skill === "reading" && currentSection && (
          <div
            ref={questionsContainerRef}
            onInput={handleQuestionInput}
            onChange={handleQuestionInput}
            onDragStart={handleContainerDragStart}
            onDragOver={handleContainerDragOver}
            onDrop={handleContainerDrop}
            onClick={handleContainerClick}
            className="grid gap-3 lg:grid-cols-[1fr_1.15fr] lg:gap-4"
          >
            <Card className="min-w-0 h-[38dvh] overflow-y-auto lg:h-[calc(100vh-7.5rem)]">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{currentSection.title}</CardTitle>
              </CardHeader>
              <CardContent className="min-w-0">
                <div
                  className="mock-html-content"
                  dangerouslySetInnerHTML={{ __html: currentSection.passageHtml ?? "" }}
                />
              </CardContent>
            </Card>

            <Card className="min-w-0 h-[44dvh] overflow-y-auto lg:h-[calc(100vh-7.5rem)]">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t.mock.questionsHeading}</CardTitle>
              </CardHeader>
              <CardContent className="min-w-0">
                <div
                  className="mock-html-content"
                  dangerouslySetInnerHTML={{ __html: currentSection.questionsHtml ?? "" }}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {test.skill === "writing" && currentSection && (
          <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
            <Card className="h-[36dvh] overflow-y-auto lg:h-[calc(100vh-7.5rem)]">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{currentSection.title}</CardTitle>
                {currentSection.instruction && (
                  <p className="text-xs text-muted-foreground">{currentSection.instruction}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed">{currentSection.promptText}</p>
                {currentSection.imageUrl && (
                  <div className="overflow-hidden rounded-xl border border-border bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentSection.imageUrl}
                      alt="Writing Task 1 Visual"
                      className="mx-auto max-h-96 w-auto object-contain"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="flex h-[46dvh] flex-col lg:h-[calc(100vh-7.5rem)]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">
                  {currentSection.partNumber === 1 ? "Task 1" : "Task 2"} {t.mock.answerLabel}
                </CardTitle>
                <Badge variant="secondary">
                  {countWords(currentSection.partNumber === 1 ? task1Text : task2Text)} /{" "}
                  {currentSection.partNumber === 1 ? "150+" : "250+"} {t.mock.wordsUnit}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <textarea
                  value={currentSection.partNumber === 1 ? task1Text : task2Text}
                  onChange={(e) =>
                    currentSection.partNumber === 1
                      ? setTask1Text(e.target.value)
                      : setTask2Text(e.target.value)
                  }
                  placeholder={t.mock.editorPlaceholder}
                  className="min-h-[340px] flex-1 w-full resize-none rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed outline-none focus:border-foreground/40"
                />
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
