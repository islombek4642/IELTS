import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { GoogleGenAI, Type } from "@google/genai";
import { db } from "@/db";
import { mockAttempts, mockTests } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";

function normalizeKey(k: string): string {
  return k.replace(/^q/i, "").trim().toLowerCase();
}

function normalizeVal(v: string): string {
  return v
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,!?;:]+$/g, "");
}

function listeningScoreToBand(correct: number, total: number): number {
  if (total <= 0) return 0;
  const scaled = Math.round((correct / total) * 40);
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 32) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 26) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 18) return 5.5;
  if (scaled >= 16) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  if (scaled >= 6) return 3.5;
  return 3.0;
}

function readingScoreToBand(correct: number, total: number): number {
  if (total <= 0) return 0;
  const scaled = Math.round((correct / total) * 40);
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 33) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 27) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 19) return 5.5;
  if (scaled >= 15) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  if (scaled >= 6) return 3.5;
  return 3.0;
}

function roundToHalfBand(raw: number): number {
  const clamped = Math.max(0, Math.min(9, raw));
  return Math.round(clamped * 2) / 2;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  const { slug } = await context.params;

  const [test] = await db
    .select()
    .from(mockTests)
    .where(eq(mockTests.slug, slug))
    .limit(1);

  if (!test) {
    return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    answers?: Record<string, string | string[]>;
    task1Text?: string;
    task2Text?: string;
    locale?: string;
  };

  if (test.skill === "writing") {
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const task1Text = (body.task1Text ?? "").trim();
    const task2Text = (body.task2Text ?? "").trim();
    const locale = body.locale ?? "uz";

    if (!task1Text && !task2Text) {
      return NextResponse.json(
        { error: "Please write at least one task before submitting." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const task1Prompt = test.sections[0]?.promptText ?? "";
    const task2Prompt = test.sections[1]?.promptText ?? "";

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Task 1 Prompt: ${task1Prompt}\nStudent Task 1:\n${task1Text || "(Empty)"}\n\nTask 2 Prompt: ${task2Prompt}\nStudent Task 2:\n${task2Text || "(Empty)"}`,
      config: {
        systemInstruction: `You are an official IELTS Writing examiner. Score Task 1 and Task 2 strictly on the 0.0-9.0 IELTS band scale (0.5 increments). Provide concise, actionable feedback in "${locale}" (uz = Latin Uzbek, ru = Russian, en = English).`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            task1Band: { type: Type.NUMBER },
            task2Band: { type: Type.NUMBER },
            task1Feedback: { type: Type.STRING },
            task2Feedback: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            "task1Band",
            "task2Band",
            "task1Feedback",
            "task2Feedback",
            "strengths",
            "improvements",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? "{}") as {
      task1Band?: number;
      task2Band?: number;
      task1Feedback?: string;
      task2Feedback?: string;
      strengths?: string[];
      improvements?: string[];
    };

    const task1Band = roundToHalfBand(Number(parsed.task1Band ?? 0));
    const task2Band = roundToHalfBand(Number(parsed.task2Band ?? 0));
    // Official IELTS Writing weighting: Task 2 carries twice the weight of Task 1
    const overallBand = roundToHalfBand((task1Band + 2 * task2Band) / 3);

    const evaluation = {
      overallBand,
      task1Band,
      task2Band,
      task1Feedback: parsed.task1Feedback ?? "",
      task2Feedback: parsed.task2Feedback ?? "",
      strengths: parsed.strengths ?? [],
      improvements: parsed.improvements ?? [],
    };

    await db.insert(mockAttempts).values({
      userId: user.id,
      mockSlug: test.slug,
      skill: "writing",
      correctCount: 0,
      totalCount: 2,
      bandScore: overallBand.toFixed(1),
      details: evaluation,
    });

    return NextResponse.json({
      skill: "writing",
      evaluation,
    });
  }

  // Listening & Reading objective grading
  const rawUserMap = new Map<string, string | string[]>();
  for (const [k, v] of Object.entries(body.answers ?? {})) {
    rawUserMap.set(normalizeKey(k), v);
  }

  const keyEntries = Object.entries(test.answerKey ?? {});
  let correctCount = 0;
  let totalCount = 0;

  const breakdown = keyEntries.map(([origKey, expectedRaw]) => {
    const nk = normalizeKey(origKey);
    const rawUser = rawUserMap.get(nk);
    const userAns = Array.isArray(rawUser) ? rawUser.join(", ") : String(rawUser ?? "");

    if (/[-_]/.test(nk) && Array.isArray(expectedRaw)) {
      const expSet = [...new Set(expectedRaw.map((x) => normalizeVal(String(x))))];
      const usrArr = Array.isArray(rawUser)
        ? rawUser
        : String(rawUser ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      const usrSet = [...new Set(usrArr.map((x) => normalizeVal(String(x))).filter(Boolean))];
      const matched = usrSet.filter((u) => expSet.includes(u)).length;
      const maxMarks = Math.max(1, expSet.length);
      correctCount += Math.min(maxMarks, matched);
      totalCount += maxMarks;

      return {
        key: origKey,
        questionNumber: nk,
        userAnswer: userAns,
        expected: expectedRaw.join(", "),
        isCorrect: matched === maxMarks && usrSet.length === maxMarks,
      };
    }

    totalCount += 1;
    const normUser = normalizeVal(userAns);
    const accepted = Array.isArray(expectedRaw)
      ? expectedRaw.map((x) => normalizeVal(String(x)))
      : [normalizeVal(String(expectedRaw))];
    const isCorrect = normUser.length > 0 && accepted.includes(normUser);
    if (isCorrect) correctCount += 1;

    return {
      key: origKey,
      questionNumber: nk,
      userAnswer: userAns,
      expected: Array.isArray(expectedRaw) ? expectedRaw.join(" / ") : String(expectedRaw),
      isCorrect,
    };
  });

  const bandScore =
    test.skill === "reading"
      ? readingScoreToBand(correctCount, totalCount)
      : listeningScoreToBand(correctCount, totalCount);

  if (user) {
    await db.insert(mockAttempts).values({
      userId: user.id,
      mockSlug: test.slug,
      skill: test.skill,
      correctCount,
      totalCount,
      bandScore: bandScore.toFixed(1),
      details: { title: test.title },
    });
  }

  return NextResponse.json({
    skill: test.skill,
    correctCount,
    totalCount,
    bandScore,
    breakdown,
  });
}
