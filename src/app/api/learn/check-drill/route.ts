import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { learningDrills } from "@/db/schema";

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

export async function POST(req: Request) {
  const body = (await req.json()) as {
    drillId?: string;
    answers?: Record<string, string | string[]>;
  };

  const drillId = body.drillId ?? "";
  if (!drillId) {
    return NextResponse.json({ error: "drillId is required" }, { status: 400 });
  }

  const [drill] = await db
    .select()
    .from(learningDrills)
    .where(eq(learningDrills.id, drillId))
    .limit(1);

  if (!drill) {
    return NextResponse.json({ error: "Drill not found" }, { status: 404 });
  }

  const rawUserMap = new Map<string, string | string[]>();
  for (const [k, v] of Object.entries(body.answers ?? {})) {
    rawUserMap.set(normalizeKey(k), v);
  }

  const entries = Object.entries(drill.answerKey ?? {});
  let correctCount = 0;
  let totalCount = 0;

  const breakdown = entries.map(([origKey, expectedRaw]) => {
    const nk = normalizeKey(origKey);
    const rawUser = rawUserMap.get(nk);
    const userAnswer = Array.isArray(rawUser) ? rawUser.join(", ") : String(rawUser ?? "");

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
        userAnswer,
        expected: expectedRaw.join(", "),
        isCorrect: matched === maxMarks && usrSet.length === maxMarks,
      };
    }

    totalCount += 1;
    const normUser = normalizeVal(userAnswer);
    const accepted = Array.isArray(expectedRaw)
      ? expectedRaw.map((x) => normalizeVal(String(x)))
      : [normalizeVal(String(expectedRaw))];
    const isCorrect = normUser.length > 0 && accepted.includes(normUser);
    if (isCorrect) correctCount += 1;

    return {
      key: origKey,
      questionNumber: nk,
      userAnswer,
      expected: Array.isArray(expectedRaw) ? expectedRaw.join(" / ") : String(expectedRaw),
      isCorrect,
    };
  });

  return NextResponse.json({
    correctCount,
    totalCount,
    breakdown,
  });
}
