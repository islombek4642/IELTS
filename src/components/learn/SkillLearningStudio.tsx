"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Eraser,
  FileBarChart2,
  FileText,
  Headphones,
  Highlighter,
  Layers,
  Lock,
  Maximize2,
  MessageSquarePlus,
  Mic,
  Minimize2,
  RotateCcw,
  Send,
  Square,
  Target,
  Volume2,
  XCircle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized } from "@/types/ielts";
import type { SkillSubSection } from "@/data/other-skills";
import {
  getListeningGuide,
  getReadingGuide,
  SPEAKING_PRACTICE_CARDS,
} from "@/data/learning-drills";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DbDrill {
  id: string;
  skill: string;
  moduleSlug: string;
  title: string;
  sourceMockSlug: string;
  audioUrl: string | null;
  passageHtml: string | null;
  questionsHtml: string;
  questionCount: number;
}

interface DrillBreakdownItem {
  key: string;
  questionNumber: string;
  userAnswer: string;
  expected: string;
  isCorrect: boolean;
}

interface DrillCheckResult {
  correctCount: number;
  totalCount: number;
  breakdown: DrillBreakdownItem[];
}

interface DbPrompt {
  id: string;
  title: string;
  promptText: string;
  imageUrl: string | null;
}

interface DbToolkitChunk {
  id: string;
  sourceName: string;
  content: string;
}

interface AiLearnEval {
  passed: boolean;
  bandEstimate: number;
  feedback: string;
  guidingQuestion: string;
  upgradedPhrases: string[];
}

const TASK1_STEPS = ["intro", "overview", "body1", "body2", "full"] as const;
type Task1Step = (typeof TASK1_STEPS)[number];

const TASK1_STEP_GUIDES: Record<
  Task1Step,
  { label: Record<"uz" | "ru" | "en", string>; hint: Record<"uz" | "ru" | "en", string> }
> = {
  intro: {
    label: { uz: "1. Intro", ru: "1. Intro", en: "1. Intro" },
    hint: {
      uz: "Topshiriq shartini o‘z so‘zlaringiz bilan (paraphrase) 1–2 gapda yozing. Hali raqamlar va trendlarni yozmang.",
      ru: "Перефразируйте задание своими словами в 1–2 предложениях. Пока не указывайте цифры и тренды.",
      en: "Paraphrase the task prompt in 1–2 sentences. Do not include specific numbers or trends yet.",
    },
  },
  overview: {
    label: { uz: "2. Overview", ru: "2. Overview", en: "2. Overview" },
    hint: {
      uz: "Grafikdagi eng asosiy umumiy trendlar va katta farqlarni raqamlarsiz 2–3 gapda umumlashtiring.",
      ru: "Обобщите главные общие тренды и ключевые различия в 2–3 предложениях без точных цифр.",
      en: "Summarize the main overall trends and key extremes in 2–3 sentences without raw numbers.",
    },
  },
  body1: {
    label: { uz: "3. Body 1", ru: "3. Body 1", en: "3. Body 1" },
    hint: {
      uz: "Ma’lumotlarning birinchi guruhini aniq raqamlar va taqqoslashlar bilan tahlil qiling.",
      ru: "Опишите первую группу данных с точными цифрами и сравнениями.",
      en: "Group and report the first set of key features with accurate data and comparisons.",
    },
  },
  body2: {
    label: { uz: "4. Body 2", ru: "4. Body 2", en: "4. Body 2" },
    hint: {
      uz: "Qolgan asosiy ko‘rsatkichlarni mantiqiy guruhlab, aniq raqamlar bilan yakunlang.",
      ru: "Логически сгруппируйте оставшиеся ключевые показатели с точными цифрами.",
      en: "Group the remaining key features logically with accurate supporting figures.",
    },
  },
  full: {
    label: { uz: "5. Full", ru: "5. Full", en: "5. Full" },
    hint: {
      uz: "Barcha 4 qismni birlashtiring (kamida 150 so‘z) va yaxlit Task 1 hisoboti sifatida yakuniy baho oling.",
      ru: "Объедините все 4 части (минимум 150 слов) и получите итоговую оценку за весь отчёт.",
      en: "Combine all 4 parts (150+ words) and submit for a full Task 1 evaluation.",
    },
  },
};

const TASK1_TOOLKIT: Record<string, string[]> = {
  intro: [
    "The chart illustrates...",
    "The graph compares...",
    "The table provides information about...",
    "The diagram depicts the process of...",
  ],
  overview: [
    "Overall, it is clear that...",
    "In general, the most noticeable trend is...",
    "Looking at the overall picture, ... experienced an upward trend.",
    "Overall, while X increased significantly, Y declined.",
  ],
  body1: [
    "In terms of..., the figure stood at...",
    "Starting at..., it rose sharply to...",
    "By contrast, ... accounted for only...",
    "Between ... and ..., there was a steady growth in...",
  ],
  body2: [
    "Turning to..., a similar pattern was observed.",
    "Meanwhile, ... remained relatively stable at...",
    "Compared with..., ... was roughly twice as high.",
    "Finally, in the final stage, ...",
  ],
  full: [
    "Overall, ...",
    "In comparison, ...",
    "Over the given period, ...",
    "Subsequently, ...",
  ],
};

const TASK1_STORAGE_KEY = "ielts_task1_progress_v1";
const COMPLETED_DRILLS_KEY = "ielts_completed_drills_v1";

const LABELS = {
  uz: {
    strategyTitle: "Strategiya va tuzoqlar",
    trapsTitle: "Ko‘p uchraydigan tuzoqlar",
    realDrillsTitle: "Amaliy mashqlar (HTML bazadan)",
    checkBtn: "Tekshirish",
    checking: "Tekshirilmoqda...",
    fullMockBtn: "Full Mock da sinab ko‘rish",
    writePlaceholder:
      "Javobingizni shu yerga yozing... AI ustoz sizning o‘rningizga yozmaydi, xatolaringizni tushuntiradi.",
    aiEvaluate: "AI Ustozga yuborish",
    guidingQ: "Yo‘naltiruvchi savol",
    toolkitTab: "PDF Toolkit",
    practiceTab: "AI Mashg‘ulot",
    words: "so‘z",
    questionsHeading: "Savollar",
    passageHeading: "Matn",
    resultLabel: "Natija",
    yourAns: "Sizning javobingiz",
    correctAns: "To‘g‘ri javob",
    noDrills: "Mashqlar yuklanmoqda yoki topilmadi.",
    startMic: "Ovoz yozish",
    stopMic: "To‘xtatish",
    micError: "Mikrofonga ruxsat berilmadi yoki brauzer qo‘llab-quvvatlamaydi.",
    lockedHint: "Oldingi bosqichdan o‘ting",
    nextStepBtn: "Keyingi bosqichga o‘tish",
    stepCompleted: "Barcha bosqichlar yakunlandi!",
    startFocus: "Fokus rejimi",
    exitFocus: "Chiqish",
    nextDrill: "Keyingi mashq",
    detailsBtn: "Tafsilotlar",
    viewPassage: "Matn",
    viewQuestions: "Savollar",
    viewSplit: "Ikkalasi",
    prepTimer: "1:00 Tayyorlanish",
    speakTimer: "2:00 Gapirish",
    replyFollowUp: "Shu savolga javob berish",
    assembleBtn: "Qismlarni birlashtirish",
    toolkitHelper: "Foydali iboralar",
    minWordsHint: "Tavsiya: kamida 150 so‘z",
    yourRecording: "Yozilgan ovozingiz",
    exitConfirmTitle: "Fokus rejimidan chiqasizmi?",
    exitConfirmBody: "Hali tekshirilmagan javoblaringiz bor. Chiqsangiz ham davom etasizmi?",
    exitConfirmYes: "Ha, chiqish",
    exitConfirmNo: "Mashqda qolish",
    transcriptBtn: "Original transkripsiya",
    transcriptLoading: "Audio transkripsiya qilinmoqda...",
    transcriptError: "Transkripsiyani yuklab bo‘lmadi.",
    highlightBtn: "Highlight",
    clearHighlights: "Tozalash",
  },
  ru: {
    strategyTitle: "Стратегия и ловушки",
    trapsTitle: "Частые ловушки",
    realDrillsTitle: "Практические задания (из базы)",
    checkBtn: "Проверить",
    checking: "Проверка...",
    fullMockBtn: "Попробовать в Full Mock",
    writePlaceholder:
      "Напишите ваш ответ здесь... AI-наставник не пишет за вас, а объясняет ошибки.",
    aiEvaluate: "Отправить AI-наставнику",
    guidingQ: "Наводящий вопрос",
    toolkitTab: "PDF Toolkit",
    practiceTab: "AI Практика",
    words: "слов",
    questionsHeading: "Вопросы",
    passageHeading: "Текст",
    resultLabel: "Результат",
    yourAns: "Ваш ответ",
    correctAns: "Правильный ответ",
    noDrills: "Загрузка заданий...",
    startMic: "Запись голоса",
    stopMic: "Остановить",
    micError: "Нет доступа к микрофону или браузер не поддерживается.",
    lockedHint: "Сначала пройдите предыдущий шаг",
    nextStepBtn: "Перейти к следующему шагу",
    stepCompleted: "Все шаги выполнены!",
    startFocus: "Режим фокуса",
    exitFocus: "Выйти",
    nextDrill: "Следующее задание",
    detailsBtn: "Подробнее",
    viewPassage: "Текст",
    viewQuestions: "Вопросы",
    viewSplit: "Оба",
    prepTimer: "1:00 Подготовка",
    speakTimer: "2:00 Ответ",
    replyFollowUp: "Ответить на этот вопрос",
    assembleBtn: "Собрать части",
    toolkitHelper: "Полезные фразы",
    minWordsHint: "Цель: минимум 150 слов",
    yourRecording: "Ваша запись",
    exitConfirmTitle: "Выйти из режима фокуса?",
    exitConfirmBody: "У вас есть непроверенные ответы. Всё равно выйти?",
    exitConfirmYes: "Да, выйти",
    exitConfirmNo: "Остаться",
    transcriptBtn: "Оригинальная транскрипция",
    transcriptLoading: "Расшифровка аудио...",
    transcriptError: "Не удалось загрузить транскрипцию.",
    highlightBtn: "Выделить",
    clearHighlights: "Очистить",
  },
  en: {
    strategyTitle: "Strategy & common traps",
    trapsTitle: "Common traps",
    realDrillsTitle: "Practice drills (from DB)",
    checkBtn: "Check answers",
    checking: "Checking...",
    fullMockBtn: "Practice in Full Mock",
    writePlaceholder:
      "Write your response here... Your AI coach won't write for you, but will guide your improvements.",
    aiEvaluate: "Submit to AI Coach",
    guidingQ: "Guiding question",
    toolkitTab: "PDF Toolkit",
    practiceTab: "AI Practice",
    words: "words",
    questionsHeading: "Questions",
    passageHeading: "Passage",
    resultLabel: "Result",
    yourAns: "Your answer",
    correctAns: "Correct answer",
    noDrills: "Loading drills...",
    startMic: "Record voice",
    stopMic: "Stop recording",
    micError: "Microphone permission denied or unsupported browser.",
    lockedHint: "Pass the previous step first",
    nextStepBtn: "Continue to next step",
    stepCompleted: "All steps completed!",
    startFocus: "Focus mode",
    exitFocus: "Exit",
    nextDrill: "Next drill",
    detailsBtn: "Details",
    viewPassage: "Passage",
    viewQuestions: "Questions",
    viewSplit: "Split",
    prepTimer: "1:00 Prep",
    speakTimer: "2:00 Speak",
    replyFollowUp: "Answer this question",
    assembleBtn: "Assemble parts",
    toolkitHelper: "Useful phrases",
    minWordsHint: "Target: 150+ words",
    yourRecording: "Your recording",
    exitConfirmTitle: "Exit focus mode?",
    exitConfirmBody: "You have unchecked work in progress. Exit anyway?",
    exitConfirmYes: "Yes, exit",
    exitConfirmNo: "Stay",
    transcriptBtn: "Original transcript",
    transcriptLoading: "Transcribing audio...",
    transcriptError: "Could not load transcript.",
    highlightBtn: "Highlight",
    clearHighlights: "Clear",
  },
} as const;

export function SkillLearningStudio({
  skill,
  section,
}: {
  skill: "listening" | "reading" | "speaking" | "writing-task-1";
  section: SkillSubSection;
}) {
  const { locale, t } = useI18n();
  const ui = LABELS[locale];

  const skillMeta = {
    listening: {
      title: t.dashboard.skills.listeningTitle,
      href: "/listening",
      icon: <Headphones className="h-5 w-5" />,
      extraCrumbs: [],
    },
    reading: {
      title: t.dashboard.skills.readingTitle,
      href: "/reading",
      icon: <BookOpen className="h-5 w-5" />,
      extraCrumbs: [],
    },
    speaking: {
      title: t.dashboard.skills.speakingTitle,
      href: "/speaking",
      icon: <Mic className="h-5 w-5" />,
      extraCrumbs: [],
    },
    "writing-task-1": {
      title: t.writing.task1Title,
      href: "/writing/task-1",
      icon: <FileBarChart2 className="h-5 w-5" />,
      extraCrumbs: [{ label: t.nav.writing, href: "/writing" }],
    },
  }[skill];

  const sectionTitle = pickLocalized(section.title, locale);
  const sectionDesc = pickLocalized(section.description, locale);

  // Real DB drills for Listening & Reading
  const [drills, setDrills] = useState<DbDrill[]>([]);
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const currentKey = `${skill}:${section.slug}`;
  const drillLoading = loadedKey !== currentKey;
  const [showStrategy, setShowStrategy] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [selectedDrag, setSelectedDrag] = useState<{ value: string; label: string } | null>(null);
  const [checkingDrill, setCheckingDrill] = useState(false);
  const [drillResult, setDrillResult] = useState<DrillCheckResult | null>(null);
  const [showDrillDetails, setShowDrillDetails] = useState(false);
  const [completedDrills, setCompletedDrills] = useState<Record<string, boolean>>({});
  const [readingView, setReadingView] = useState<"split" | "passage" | "questions">("split");
  const [playbackRate, setPlaybackRate] = useState(1);
  const [transcriptHtml, setTranscriptHtml] = useState<string | null>(null);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [transcriptError, setTranscriptError] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightCount, setHighlightCount] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const passageRef = useRef<HTMLDivElement | null>(null);
  const drillContainerRef = useRef<HTMLDivElement | null>(null);

  // Practice Focus Mode
  const [focusMode, setFocusMode] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const toggleFocusMode = (next: boolean) => {
    setFocusMode(next);
    setShowExitConfirm(false);
    document.documentElement.dataset.examFocus = next ? "true" : "false";
    window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: next }));
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COMPLETED_DRILLS_KEY);
      if (raw) setCompletedDrills(JSON.parse(raw));
    } catch {}
    return () => {
      document.documentElement.dataset.examFocus = "false";
      window.dispatchEvent(new CustomEvent("exam-focus-change", { detail: false }));
    };
  }, []);

  // Task 1 & Speaking DB state
  const [prompts, setPrompts] = useState<DbPrompt[]>([]);
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [toolkitChunks, setToolkitChunks] = useState<DbToolkitChunk[]>([]);
  const [task1Step, setTask1Step] = useState<Task1Step>("intro");
  const [task1UnlockedMap, setTask1UnlockedMap] = useState<Record<string, number>>({});
  const [task1DraftsMap, setTask1DraftsMap] = useState<
    Record<string, Partial<Record<Task1Step, string>>>
  >({});
  const [showTask1Toolkit, setShowTask1Toolkit] = useState(false);
  const [speakingTab, setSpeakingTab] = useState<"practice" | "toolkit">("practice");
  const [activeFollowUp, setActiveFollowUp] = useState<string | null>(null);
  const [part2Phase, setPart2Phase] = useState<"idle" | "prep" | "speak">("idle");
  const [part2Left, setPart2Left] = useState(0);
  const [submission, setSubmission] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiEval, setAiEval] = useState<AiLearnEval | null>(null);

  useEffect(() => {
    if (part2Phase === "idle" || part2Left <= 0) return;
    const id = window.setInterval(() => {
      setPart2Left((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [part2Phase, part2Left]);

  const activeTask1Prompt = prompts[activePromptIdx] ?? prompts[0];
  const task1PromptKey = `${section.slug}:${activeTask1Prompt?.id ?? activePromptIdx}`;
  const task1UnlockedUpTo = task1UnlockedMap[task1PromptKey] ?? 0;

  useEffect(() => {
    if (skill !== "writing-task-1") return;
    try {
      const raw = window.localStorage.getItem(TASK1_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          unlocked?: Record<string, number>;
          drafts?: Record<string, Partial<Record<Task1Step, string>>>;
        };
        if (parsed.unlocked) setTask1UnlockedMap(parsed.unlocked);
        if (parsed.drafts) setTask1DraftsMap(parsed.drafts);
      }
    } catch {}
  }, [skill]);

  const persistTask1Progress = (
    nextUnlocked: Record<string, number>,
    nextDrafts: Record<string, Partial<Record<Task1Step, string>>>
  ) => {
    try {
      window.localStorage.setItem(
        TASK1_STORAGE_KEY,
        JSON.stringify({ unlocked: nextUnlocked, drafts: nextDrafts })
      );
    } catch {}
  };

  useEffect(() => {
    if (skill !== "writing-task-1") return;
    const savedDraft = task1DraftsMap[task1PromptKey]?.[task1Step] ?? "";
    setSubmission(savedDraft);
  }, [skill, task1PromptKey, task1Step, task1DraftsMap]);

  // Speaking Microphone Recording + Live Speech-to-Text
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  const stopRecording = () => {
    try {
      mediaRecorderRef.current?.stop();
    } catch {}
    try {
      recognitionRef.current?.stop();
    } catch {}
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setRecording(false);
  };

  const hasUnsavedFocusWork =
    skill === "listening" || skill === "reading"
      ? Object.keys(answers).length > 0 && !drillResult
      : Boolean(submission.trim()) && !aiEval;

  const requestExitFocus = () => {
    if (hasUnsavedFocusWork || recording) {
      setShowExitConfirm(true);
    } else {
      audioRef.current?.pause();
      toggleFocusMode(false);
    }
  };

  const confirmExitFocus = () => {
    audioRef.current?.pause();
    if (recording) stopRecording();
    toggleFocusMode(false);
  };

  const startRecording = async () => {
    setMicError(null);
    setRecordedAudioUrl(null);
    setRecordSeconds(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setRecordedAudioUrl(URL.createObjectURL(blob));
      };
      mr.start();
      mediaRecorderRef.current = mr;

      const win = window as unknown as {
        SpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          start: () => void;
          stop: () => void;
        };
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = "en-US";
        rec.onresult = (event) => {
          let added = "";
          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i]?.[0]?.transcript;
            if (item) added = item;
          }
          if (added.trim()) {
            setSubmission((prev) => (prev ? `${prev.trim()} ${added.trim()}` : added.trim()));
          }
        };
        rec.start();
        recognitionRef.current = rec;
      }

      setRecording(true);
    } catch {
      setMicError(ui.micError);
      setRecording(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/learn?skill=${encodeURIComponent(skill)}&slug=${encodeURIComponent(section.slug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setDrills(Array.isArray(data.drills) ? data.drills : []);
        setPrompts(Array.isArray(data.prompts) ? data.prompts : []);
        setToolkitChunks(Array.isArray(data.toolkitChunks) ? data.toolkitChunks : []);
        setActiveDrillIdx(0);
        setAnswers({});
        setDrillResult(null);
        setLoadedKey(`${skill}:${section.slug}`);
      })
      .catch(() => {
        if (active) setLoadedKey(`${skill}:${section.slug}`);
      });
    return () => {
      active = false;
    };
  }, [skill, section.slug]);

  const activeDrill = drills[activeDrillIdx] ?? drills[0];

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

  useEffect(() => {
    const container = drillContainerRef.current;
    if (!container || !activeDrill) return;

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
        const zNum = z.dataset.questionId || z.dataset.qStart || zKey.replace(/^q/i, "");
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
  }, [activeDrill, answers]);

  const handleDrillInput = (e: React.FormEvent<HTMLDivElement>) => {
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
      const container = drillContainerRef.current;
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

  const handleDrillDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const dragEl = target?.closest<HTMLElement>(
      '.drag-item, .heading-drag-item, .drag-heading, .draggable-option, [draggable="true"]'
    );
    if (!dragEl || dragEl.classList.contains("is-used")) return;
    const meta = getDragMeta(dragEl);
    e.dataTransfer.setData("text/plain", JSON.stringify(meta));
    setSelectedDrag(meta);
  };

  const handleDrillDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const zone = target?.closest<HTMLElement>(
      ".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone"
    );
    if (zone) {
      e.preventDefault();
    }
  };

  const handleDrillDrop = (e: React.DragEvent<HTMLDivElement>) => {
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

  const handleDrillClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    if (!target) return;

    const td = target.closest<HTMLTableCellElement>("td");
    if (td && !(target instanceof HTMLInputElement) && !target.closest("label")) {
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
      drillContainerRef.current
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
        drillContainerRef.current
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

  const fetchTranscript = async (drillId: string) => {
    setTranscriptLoading(true);
    setTranscriptError(null);
    try {
      const res = await fetch("/api/learn/transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drillId }),
      });
      const data = (await res.json()) as { transcriptHtml?: string; error?: string };
      if (!res.ok || !data.transcriptHtml) {
        throw new Error(data.error || ui.transcriptError);
      }
      setTranscriptHtml(data.transcriptHtml);
    } catch (err) {
      setTranscriptError(err instanceof Error ? err.message : ui.transcriptError);
    } finally {
      setTranscriptLoading(false);
    }
  };

  const handlePassageMouseUp = () => {
    if (!highlightMode || !passageRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (!passageRef.current.contains(range.commonAncestorContainer)) return;

    const mark = document.createElement("mark");
    mark.className =
      "ielts-user-highlight rounded bg-amber-200/80 px-0.5 text-foreground dark:bg-amber-500/35 cursor-pointer";
    try {
      range.surroundContents(mark);
    } catch {
      const frag = range.extractContents();
      mark.appendChild(frag);
      range.insertNode(mark);
    }
    sel.removeAllRanges();
    setHighlightCount(
      passageRef.current.querySelectorAll("mark.ielts-user-highlight").length
    );
  };

  const handlePassageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target instanceof HTMLElement ? e.target : null;
    const mark = target?.closest("mark.ielts-user-highlight");
    if (!mark || !passageRef.current) return;
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
    setHighlightCount(
      passageRef.current.querySelectorAll("mark.ielts-user-highlight").length
    );
  };

  const clearAllHighlights = () => {
    if (!passageRef.current) return;
    passageRef.current.querySelectorAll("mark.ielts-user-highlight").forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      parent.removeChild(mark);
      parent.normalize();
    });
    setHighlightCount(0);
  };

  const handleDrillCheck = async () => {
    if (!activeDrill || checkingDrill) return;
    setCheckingDrill(true);
    try {
      const res = await fetch("/api/learn/check-drill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drillId: activeDrill.id, answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setDrillResult(data);
        setShowDrillDetails(false);
        const nextDone = { ...completedDrills, [activeDrill.id]: true };
        setCompletedDrills(nextDone);
        try {
          window.localStorage.setItem(COMPLETED_DRILLS_KEY, JSON.stringify(nextDone));
        } catch {}
        if (skill === "listening") {
          setShowTranscript(true);
          if (!transcriptHtml) {
            void fetchTranscript(activeDrill.id);
          }
        }
      }
    } finally {
      setCheckingDrill(false);
    }
  };

  const wordCount = submission.trim() ? submission.trim().split(/\s+/).length : 0;

  const handleAiSubmit = async (promptText: string) => {
    if (!submission.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/learn/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skill,
          slug: section.slug,
          step: skill === "writing-task-1" ? task1Step : section.slug,
          prompt: promptText,
          submission,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed");
      const evalResult = data.evaluation as AiLearnEval;
      setAiEval(evalResult);

      if (skill === "writing-task-1" && evalResult?.passed) {
        const curIdx = TASK1_STEPS.indexOf(task1Step);
        const nextUnlockedVal = Math.min(
          TASK1_STEPS.length - 1,
          Math.max(task1UnlockedUpTo, curIdx + 1)
        );
        if (nextUnlockedVal > task1UnlockedUpTo) {
          const nextMap = { ...task1UnlockedMap, [task1PromptKey]: nextUnlockedVal };
          setTask1UnlockedMap(nextMap);
          persistTask1Progress(nextMap, task1DraftsMap);
        }
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Error");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        {focusMode ? (
          <div className="sticky top-2 z-30 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card/95 px-3.5 py-2.5 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={requestExitFocus}
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                {ui.exitFocus}
              </Button>
              <span className="truncate text-sm font-medium">
                {sectionTitle}
                {(skill === "listening" || skill === "reading") && activeDrill
                  ? ` — #${activeDrillIdx + 1}`
                  : ""}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {(skill === "listening" || skill === "reading") && activeDrill && (
                <Button
                  size="sm"
                  onClick={() => void handleDrillCheck()}
                  disabled={checkingDrill}
                >
                  {checkingDrill ? ui.checking : ui.checkBtn}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={requestExitFocus}
                aria-label={ui.exitFocus}
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Breadcrumbs
                items={[
                  { label: t.nav.dashboard, href: "/dashboard" },
                  ...skillMeta.extraCrumbs,
                  { label: skillMeta.title, href: skillMeta.href },
                  { label: sectionTitle },
                ]}
              />
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                  {skillMeta.icon}
                </span>
                <div>
                  <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
                    {sectionTitle}
                  </h1>
                  <p className="mt-0.5 text-sm text-muted-foreground">{sectionDesc}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => toggleFocusMode(true)}
              >
                <Maximize2 className="mr-1.5 h-3.5 w-3.5" />
                {ui.startFocus}
              </Button>
              {(skill === "listening" || skill === "reading") && (
                <Button asChild variant="outline" size="sm">
                  <Link href={skill === "listening" ? "/mock/listening" : "/mock/reading"}>
                    {ui.fullMockBtn}
                    <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* LISTENING & READING: STRATEGY + REAL HTML DRILLS FROM POSTGRESQL */}
        {(skill === "listening" || skill === "reading") && (() => {
          const guide =
            skill === "listening"
              ? getListeningGuide(section.slug)
              : getReadingGuide(section.slug);

          return (
            <div className="space-y-4">
              {/* Collapsible Strategy & Traps (hidden in focusMode to maximize workspace) */}
              {!focusMode && (
                <div className="rounded-2xl border border-border bg-card">
                  <button
                    type="button"
                    onClick={() => setShowStrategy((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <Compass className="h-4 w-4 text-primary" />
                      {ui.strategyTitle}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform ${
                        showStrategy ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {showStrategy && (
                    <div className="grid gap-4 border-t border-border p-4 md:grid-cols-2">
                      <ol className="list-decimal space-y-1.5 pl-5 text-xs text-muted-foreground leading-relaxed">
                        {guide.strategySteps.map((s, idx) => (
                          <li key={idx}>{pickLocalized(s, locale)}</li>
                        ))}
                      </ol>
                      <div className="space-y-1.5">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {ui.trapsTitle}
                        </p>
                        <ul className="list-disc space-y-1.5 pl-5 text-xs text-muted-foreground leading-relaxed">
                          {guide.commonTraps.map((trap, idx) => (
                            <li key={idx}>{pickLocalized(trap, locale)}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Drill Selector (hidden in focusMode so other exercise numbers don't distract) */}
              {!focusMode && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs font-medium text-muted-foreground">
                      {ui.realDrillsTitle}:
                    </span>
                    {drills.map((d, idx) => {
                      const isDone = Boolean(completedDrills[d.id]);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setActiveDrillIdx(idx);
                            setAnswers({});
                            setDrillResult(null);
                            setShowDrillDetails(false);
                            setTranscriptHtml(null);
                            setTranscriptError(null);
                            setShowTranscript(false);
                            setHighlightCount(0);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            activeDrillIdx === idx
                              ? "bg-primary text-primary-foreground"
                              : isDone
                              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "border border-border bg-card text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {isDone && <CheckCircle2 className="h-3 w-3" />}
                          #{idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {activeDrill && (
                    <Button
                      size="sm"
                      onClick={() => void handleDrillCheck()}
                      disabled={checkingDrill}
                    >
                      {checkingDrill ? ui.checking : ui.checkBtn}
                    </Button>
                  )}
                </div>
              )}

              {drillResult && (
                <Card>
                  <CardHeader className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <CardTitle className="text-base">
                          {ui.resultLabel}: {drillResult.correctCount} / {drillResult.totalCount}
                        </CardTitle>
                        <Badge
                          variant={
                            drillResult.correctCount === drillResult.totalCount
                              ? "success"
                              : "secondary"
                          }
                        >
                          {Math.round(
                            (drillResult.correctCount / Math.max(1, drillResult.totalCount)) * 100
                          )}
                          %
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {skill === "listening" && (
                          <Button
                            type="button"
                            variant={showTranscript ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              const next = !showTranscript;
                              setShowTranscript(next);
                              if (next && activeDrill && !transcriptHtml && !transcriptLoading) {
                                void fetchTranscript(activeDrill.id);
                              }
                            }}
                          >
                            <FileText className="mr-1.5 h-3.5 w-3.5" />
                            {ui.transcriptBtn}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowDrillDetails((v) => !v)}
                        >
                          {ui.detailsBtn}
                          <ChevronDown
                            className={`ml-1 h-3.5 w-3.5 transition-transform ${
                              showDrillDetails ? "rotate-180" : ""
                            }`}
                          />
                        </Button>
                        {activeDrillIdx < drills.length - 1 && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setActiveDrillIdx((i) => i + 1);
                              setAnswers({});
                              setDrillResult(null);
                              setShowDrillDetails(false);
                              setTranscriptHtml(null);
                              setTranscriptError(null);
                              setShowTranscript(false);
                              setHighlightCount(0);
                            }}
                          >
                            {ui.nextDrill} (#{activeDrillIdx + 2})
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  {skill === "listening" && showTranscript && (
                    <CardContent className="border-t border-border pt-3">
                      {transcriptLoading ? (
                        <p className="text-xs text-muted-foreground">{ui.transcriptLoading}</p>
                      ) : transcriptError ? (
                        <p className="text-xs text-destructive">{transcriptError}</p>
                      ) : transcriptHtml ? (
                        <div
                          className="max-h-72 overflow-y-auto rounded-xl border border-border bg-secondary/25 p-4 text-xs leading-relaxed space-y-2"
                          dangerouslySetInnerHTML={{ __html: transcriptHtml }}
                        />
                      ) : null}
                    </CardContent>
                  )}
                  {showDrillDetails && (
                    <CardContent className="pt-0">
                      <div className="max-h-56 overflow-auto rounded-xl border border-border">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-secondary text-muted-foreground">
                            <tr>
                              <th className="px-3 py-1.5">#</th>
                              <th className="px-3 py-1.5">{ui.yourAns}</th>
                              <th className="px-3 py-1.5">{ui.correctAns}</th>
                              <th className="px-3 py-1.5 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {drillResult.breakdown.map((row) => (
                              <tr key={row.key}>
                                <td className="px-3 py-1.5 font-mono">{row.questionNumber}</td>
                                <td className="px-3 py-1.5">{row.userAnswer || "—"}</td>
                                <td className="px-3 py-1.5 font-medium">{row.expected}</td>
                                <td className="px-3 py-1.5 text-right">
                                  {row.isCorrect ? (
                                    <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-500" />
                                  ) : (
                                    <XCircle className="inline h-3.5 w-3.5 text-destructive" />
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  )}
                </Card>
              )}

              {drillLoading ? (
                <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
              ) : !activeDrill ? (
                <Card>
                  <CardContent className="p-8 text-center text-sm text-muted-foreground">
                    {ui.noDrills}
                  </CardContent>
                </Card>
              ) : skill === "listening" ? (
                <div className="space-y-4">
                  {activeDrill.audioUrl && (
                    <div
                      className={`sticky z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card/95 p-3 shadow-sm backdrop-blur-md ${
                        focusMode ? "top-[64px]" : "top-[62px]"
                      }`}
                    >
                      <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <audio
                        ref={audioRef}
                        controls
                        src={activeDrill.audioUrl}
                        onLoadedMetadata={() => {
                          if (audioRef.current) audioRef.current.playbackRate = playbackRate;
                        }}
                        className="h-9 min-w-[200px] flex-1"
                      />
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 text-xs"
                          onClick={() => {
                            if (audioRef.current) {
                              audioRef.current.currentTime = Math.max(
                                0,
                                audioRef.current.currentTime - 5
                              );
                            }
                          }}
                        >
                          -5s
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 text-xs"
                          onClick={() => {
                            if (audioRef.current) {
                              audioRef.current.currentTime += 5;
                            }
                          }}
                        >
                          +5s
                        </Button>
                        {[0.85, 1, 1.15].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => {
                              setPlaybackRate(rate);
                              if (audioRef.current) audioRef.current.playbackRate = rate;
                            }}
                            className={`h-8 rounded-lg px-2 text-xs font-medium ${
                              playbackRate === rate
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-background text-muted-foreground"
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{activeDrill.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div
                        ref={drillContainerRef}
                        onInput={handleDrillInput}
                        onChange={handleDrillInput}
                        onDragStart={handleDrillDragStart}
                        onDragOver={handleDrillDragOver}
                        onDrop={handleDrillDrop}
                        onClick={handleDrillClick}
                        className="mock-html-content"
                        dangerouslySetInnerHTML={{ __html: activeDrill.questionsHtml }}
                      />
                      <div className="flex justify-end border-t border-border pt-3">
                        <Button
                          size="sm"
                          onClick={() => void handleDrillCheck()}
                          disabled={checkingDrill}
                        >
                          {checkingDrill ? ui.checking : ui.checkBtn}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Mobile Reading View Switcher */}
                  <div className="flex items-center gap-1.5 lg:hidden">
                    {(
                      [
                        { id: "split", label: ui.viewSplit },
                        { id: "passage", label: ui.viewPassage },
                        { id: "questions", label: ui.viewQuestions },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setReadingView(tab.id)}
                        className={`flex-1 rounded-xl py-1.5 text-xs font-medium ${
                          readingView === tab.id
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-card text-muted-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div
                    ref={drillContainerRef}
                    onInput={handleDrillInput}
                    onChange={handleDrillInput}
                    onDragStart={handleDrillDragStart}
                    onDragOver={handleDrillDragOver}
                    onDrop={handleDrillDrop}
                    onClick={handleDrillClick}
                    className="grid gap-3 lg:grid-cols-[1fr_1.15fr] lg:gap-4"
                  >
                    <Card
                      className={`min-w-0 overflow-y-auto ${
                        readingView === "questions" ? "hidden lg:block" : ""
                      } ${
                        readingView === "passage"
                          ? "h-[68dvh]"
                          : focusMode
                          ? "h-[40dvh] lg:h-[calc(100dvh-165px)]"
                          : "h-[38dvh] lg:h-[68vh]"
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CardTitle className="text-base">
                            {ui.passageHeading} — {activeDrill.title}
                          </CardTitle>
                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant={highlightMode ? "default" : "outline"}
                              className="h-7 px-2.5 text-xs"
                              onClick={() => setHighlightMode((v) => !v)}
                            >
                              <Highlighter className="mr-1 h-3 w-3" />
                              {ui.highlightBtn}
                            </Button>
                            {highlightCount > 0 && (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs"
                                onClick={clearAllHighlights}
                              >
                                <Eraser className="mr-1 h-3 w-3" />
                                {ui.clearHighlights} ({highlightCount})
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="min-w-0">
                        <div
                          ref={passageRef}
                          onMouseUp={handlePassageMouseUp}
                          onClick={handlePassageClick}
                          className={`mock-html-content ${
                            highlightMode ? "select-text cursor-text" : ""
                          }`}
                          dangerouslySetInnerHTML={{ __html: activeDrill.passageHtml ?? "" }}
                        />
                      </CardContent>
                    </Card>

                    <Card
                      className={`min-w-0 overflow-y-auto ${
                        readingView === "passage" ? "hidden lg:block" : ""
                      } ${
                        readingView === "questions"
                          ? "h-[68dvh]"
                          : focusMode
                          ? "h-[44dvh] lg:h-[calc(100dvh-165px)]"
                          : "h-[44dvh] lg:h-[68vh]"
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{ui.questionsHeading}</CardTitle>
                      </CardHeader>
                      <CardContent className="min-w-0 space-y-4">
                        <div
                          className="mock-html-content"
                          dangerouslySetInnerHTML={{ __html: activeDrill.questionsHtml }}
                        />
                        <div className="flex justify-end border-t border-border pt-3">
                          <Button
                            size="sm"
                            onClick={() => void handleDrillCheck()}
                            disabled={checkingDrill}
                          >
                            {checkingDrill ? ui.checking : ui.checkBtn}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* WRITING TASK 1 LEARNING STUDIO */}
        {skill === "writing-task-1" && (() => {
          const activePrompt = prompts[activePromptIdx] ?? prompts[0];
          const curStepIdx = TASK1_STEPS.indexOf(task1Step);
          const nextTask1Step =
            curStepIdx < TASK1_STEPS.length - 1 ? TASK1_STEPS[curStepIdx + 1] : null;

          return (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">
                      {activePrompt?.title ?? sectionTitle}
                    </CardTitle>
                    {!focusMode && prompts.length > 1 && (
                      <div className="flex flex-wrap gap-1">
                        {prompts.slice(0, 5).map((p, idx) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setActivePromptIdx(idx);
                              const nextKey = `${section.slug}:${p.id ?? idx}`;
                              const nextUnlocked = task1UnlockedMap[nextKey] ?? 0;
                              setTask1Step(TASK1_STEPS[nextUnlocked] ?? "intro");
                              setAiEval(null);
                            }}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                              activePromptIdx === idx
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            #{idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed">
                    {activePrompt?.promptText ?? sectionDesc}
                  </p>
                  {activePrompt?.imageUrl && (
                    <div className="overflow-hidden rounded-xl border border-border bg-white p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activePrompt.imageUrl}
                        alt={activePrompt.title}
                        className="mx-auto max-h-80 w-auto object-contain"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {TASK1_STEPS.map((st, idx) => {
                        const isCurrent = task1Step === st;
                        const isPassed = idx < task1UnlockedUpTo;
                        const isLocked = idx > task1UnlockedUpTo;

                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isLocked}
                            title={isLocked ? ui.lockedHint : undefined}
                            onClick={() => {
                              if (isLocked) return;
                              setTask1Step(st);
                              setAiEval(null);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              isLocked
                                ? "cursor-not-allowed border-border bg-secondary/40 text-muted-foreground opacity-55"
                                : isCurrent
                                ? "border-primary bg-primary text-primary-foreground"
                                : isPassed
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "border-border bg-card text-foreground hover:bg-secondary"
                            }`}
                          >
                            {isPassed ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : isLocked ? (
                              <Lock className="h-3 w-3 opacity-70" />
                            ) : (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-foreground/20 text-[10px] font-semibold">
                                {idx + 1}
                              </span>
                            )}
                            <span>{TASK1_STEP_GUIDES[st].label[locale]}</span>
                          </button>
                        );
                      })}
                    </div>
                    <Badge variant="secondary">
                      {wordCount} {ui.words}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                    <span>{TASK1_STEP_GUIDES[task1Step].hint[locale]}</span>
                    <button
                      type="button"
                      onClick={() => setShowTask1Toolkit((v) => !v)}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground underline-offset-2 hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {ui.toolkitHelper}
                    </button>
                  </div>
                  {showTask1Toolkit && (
                    <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-2.5">
                      {(TASK1_TOOLKIT[task1Step] ?? []).map((phrase) => (
                        <button
                          key={phrase}
                          type="button"
                          onClick={() => {
                            const nextVal = submission
                              ? `${submission.trimEnd()} ${phrase}`
                              : phrase;
                            setSubmission(nextVal);
                            const nextDrafts = {
                              ...task1DraftsMap,
                              [task1PromptKey]: {
                                ...(task1DraftsMap[task1PromptKey] ?? {}),
                                [task1Step]: nextVal,
                              },
                            };
                            setTask1DraftsMap(nextDrafts);
                            persistTask1Progress(task1UnlockedMap, nextDrafts);
                          }}
                          className="rounded-lg border border-border bg-secondary/50 px-2.5 py-1 text-xs hover:bg-secondary"
                        >
                          + {phrase}
                        </button>
                      ))}
                    </div>
                  )}
                  {task1Step === "full" && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const drafts = task1DraftsMap[task1PromptKey] ?? {};
                          const assembled = (["intro", "overview", "body1", "body2"] as const)
                            .map((s) => (drafts[s] ?? "").trim())
                            .filter(Boolean)
                            .join("\n\n");
                          if (!assembled) return;
                          setSubmission(assembled);
                          const nextDrafts = {
                            ...task1DraftsMap,
                            [task1PromptKey]: { ...drafts, full: assembled },
                          };
                          setTask1DraftsMap(nextDrafts);
                          persistTask1Progress(task1UnlockedMap, nextDrafts);
                        }}
                      >
                        <Layers className="mr-1.5 h-3.5 w-3.5" />
                        {ui.assembleBtn}
                      </Button>
                      <Badge variant={wordCount >= 150 ? "success" : "secondary"}>
                        {ui.minWordsHint} ({wordCount}/150)
                      </Badge>
                    </div>
                  )}
                  <textarea
                    value={submission}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSubmission(val);
                      const nextDrafts = {
                        ...task1DraftsMap,
                        [task1PromptKey]: {
                          ...(task1DraftsMap[task1PromptKey] ?? {}),
                          [task1Step]: val,
                        },
                      };
                      setTask1DraftsMap(nextDrafts);
                      persistTask1Progress(task1UnlockedMap, nextDrafts);
                    }}
                    placeholder={ui.writePlaceholder}
                    className="min-h-[200px] flex-1 w-full resize-y rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed outline-none focus:border-foreground/40"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {aiEval?.passed && nextTask1Step ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setTask1Step(nextTask1Step);
                          setAiEval(null);
                        }}
                      >
                        {ui.nextStepBtn} ({TASK1_STEP_GUIDES[nextTask1Step].label[locale]})
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    ) : aiEval?.passed && !nextTask1Step ? (
                      <div className="flex items-center gap-2">
                        <Badge variant="success">{ui.stepCompleted}</Badge>
                        {activePromptIdx < prompts.length - 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const nextIdx = activePromptIdx + 1;
                              setActivePromptIdx(nextIdx);
                              const nextP = prompts[nextIdx];
                              const nextKey = `${section.slug}:${nextP?.id ?? nextIdx}`;
                              const nextUnlocked = task1UnlockedMap[nextKey] ?? 0;
                              setTask1Step(TASK1_STEPS[nextUnlocked] ?? "intro");
                              setAiEval(null);
                            }}
                          >
                            {ui.nextDrill} (#{activePromptIdx + 2})
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span />
                    )}
                    <Button
                      onClick={() =>
                        void handleAiSubmit(activePrompt?.promptText ?? sectionTitle)
                      }
                      disabled={aiLoading || !submission.trim()}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {aiLoading ? ui.checking : ui.aiEvaluate}
                    </Button>
                  </div>
                  {aiError && <p className="text-xs text-destructive">{aiError}</p>}
                  {aiEval && (
                    <div className="space-y-2.5 rounded-xl border border-border bg-secondary/35 p-4 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-medium">
                          <Target className="h-4 w-4 text-primary" />
                          Band ~{aiEval.bandEstimate}
                        </span>
                        <Badge variant={aiEval.passed ? "success" : "secondary"}>
                          {aiEval.passed ? "Passed" : "Revise"}
                        </Badge>
                      </div>
                      <p className="leading-relaxed text-muted-foreground">{aiEval.feedback}</p>
                      <div className="rounded-lg border border-border bg-card p-2.5 text-xs">
                        <span className="font-semibold">{ui.guidingQ}: </span>
                        {aiEval.guidingQuestion}
                      </div>
                      {aiEval.upgradedPhrases?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {aiEval.upgradedPhrases.map((ph, i) => (
                            <Badge key={i} variant="secondary" className="text-[11px]">
                              {ph}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        })()}

        {/* SPEAKING STUDIO */}
        {skill === "speaking" && (() => {
          const cards = SPEAKING_PRACTICE_CARDS[section.slug] ?? SPEAKING_PRACTICE_CARDS["part-1"];
          const card = cards[activePromptIdx % cards.length];

          return (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSpeakingTab("practice")}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                    speakingTab === "practice"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground"
                  }`}
                >
                  {ui.practiceTab}
                </button>
                <button
                  type="button"
                  onClick={() => setSpeakingTab("toolkit")}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                    speakingTab === "toolkit"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground"
                  }`}
                >
                  {ui.toolkitTab} ({toolkitChunks.length})
                </button>
              </div>

              {speakingTab === "practice" ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{sectionTitle}</CardTitle>
                        {!focusMode && cards.length > 1 && (
                          <div className="flex gap-1">
                            {cards.map((_, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setActivePromptIdx(idx);
                                  setActiveFollowUp(null);
                                  setPart2Phase("idle");
                                  setPart2Left(0);
                                  setSubmission("");
                                  setRecordedAudioUrl(null);
                                  setAiEval(null);
                                  setAiError(null);
                                }}
                                className={`rounded-lg px-2.5 py-1 text-xs ${
                                  activePromptIdx % cards.length === idx
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-muted-foreground"
                                }`}
                              >
                                #{idx + 1}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm font-medium leading-relaxed">
                        {activeFollowUp ?? card.question}
                      </div>
                      {section.slug === "part-2" && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
                          <div className="flex items-center gap-2 text-xs font-medium">
                            <Clock className="h-4 w-4 text-primary" />
                            <span>
                              {part2Phase === "idle"
                                ? "00:00"
                                : `${String(Math.floor(part2Left / 60)).padStart(2, "0")}:${String(
                                    part2Left % 60
                                  ).padStart(2, "0")}`}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant={part2Phase === "prep" ? "default" : "outline"}
                              onClick={() => {
                                setPart2Phase("prep");
                                setPart2Left(60);
                              }}
                            >
                              {ui.prepTimer}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={part2Phase === "speak" ? "default" : "outline"}
                              onClick={() => {
                                setPart2Phase("speak");
                                setPart2Left(120);
                              }}
                            >
                              {ui.speakTimer}
                            </Button>
                            {part2Phase !== "idle" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setPart2Phase("idle");
                                  setPart2Left(0);
                                }}
                                aria-label="Reset timer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                      <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
                        {card.tips.map((tip, i) => (
                          <li key={i}>{pickLocalized(tip, locale)}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-base">{ui.practiceTab}</CardTitle>
                      <Badge variant="secondary">
                        {wordCount} {ui.words}
                      </Badge>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col gap-3">
                      {/* Voice-first primary recording control */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/35 p-3">
                        <Button
                          type="button"
                          size="sm"
                          variant={recording ? "destructive" : "default"}
                          onClick={recording ? stopRecording : () => void startRecording()}
                        >
                          {recording ? (
                            <>
                              <Square className="mr-1.5 h-3.5 w-3.5" />
                              {ui.stopMic} ({String(Math.floor(recordSeconds / 60)).padStart(2, "0")}:
                              {String(recordSeconds % 60).padStart(2, "0")})
                            </>
                          ) : (
                            <>
                              <Mic className="mr-1.5 h-3.5 w-3.5" />
                              {ui.startMic}
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => void handleAiSubmit(activeFollowUp ?? card.question)}
                          disabled={aiLoading || !submission.trim()}
                        >
                          <Send className="mr-1.5 h-3.5 w-3.5" />
                          {aiLoading ? ui.checking : ui.aiEvaluate}
                        </Button>
                      </div>
                      {micError && <p className="text-xs text-destructive">{micError}</p>}
                      {recordedAudioUrl && (
                        <div className="space-y-1 rounded-xl border border-border bg-card p-2.5">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            {ui.yourRecording}
                          </p>
                          <audio controls src={recordedAudioUrl} className="h-9 w-full" />
                        </div>
                      )}
                      <textarea
                        value={submission}
                        onChange={(e) => setSubmission(e.target.value)}
                        placeholder={ui.writePlaceholder}
                        className="min-h-[170px] flex-1 w-full resize-y rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed outline-none focus:border-foreground/40"
                      />
                      {aiError && <p className="text-xs text-destructive">{aiError}</p>}
                      {aiEval && (
                        <div className="space-y-2.5 rounded-xl border border-border bg-secondary/35 p-4 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-medium">
                              <Target className="h-4 w-4 text-primary" />
                              Band ~{aiEval.bandEstimate}
                            </span>
                          </div>
                          <p className="leading-relaxed text-muted-foreground">{aiEval.feedback}</p>
                          <div className="space-y-2 rounded-lg border border-border bg-card p-2.5 text-xs">
                            <div>
                              <span className="font-semibold">{ui.guidingQ}: </span>
                              {aiEval.guidingQuestion}
                            </div>
                            {aiEval.guidingQuestion && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setActiveFollowUp(aiEval.guidingQuestion);
                                  setSubmission("");
                                  setRecordedAudioUrl(null);
                                  setAiEval(null);
                                }}
                              >
                                <MessageSquarePlus className="mr-1.5 h-3.5 w-3.5" />
                                {ui.replyFollowUp}
                              </Button>
                            )}
                          </div>
                          {aiEval.upgradedPhrases?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {aiEval.upgradedPhrases.map((ph, i) => (
                                <Badge key={i} variant="secondary" className="text-[11px]">
                                  {ph}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {toolkitChunks.map((chunk) => (
                    <Card key={chunk.id}>
                      <CardHeader className="pb-2">
                        <Badge variant="secondary" className="w-fit text-[11px]">
                          {chunk.sourceName}
                        </Badge>
                      </CardHeader>
                      <CardContent>
                        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted-foreground">
                          {chunk.content}
                        </pre>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
        {/* Exit Focus Confirmation Modal */}
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xl">
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold">{ui.exitConfirmTitle}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {ui.exitConfirmBody}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowExitConfirm(false)}
                >
                  {ui.exitConfirmNo}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={confirmExitFocus}
                >
                  {ui.exitConfirmYes}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
