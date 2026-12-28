import { and, eq } from "drizzle-orm";
import { extractText } from "unpdf";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/db";
import { knowledgeChunks } from "@/db/schema";
import { getModuleBySlug } from "@/data/task2-modules";
import type { LessonStepId, ToolkitChunk } from "@/types/ielts";

const MODULE_KEYWORDS: { slug: string; pattern: RegExp }[] = [
  { slug: "agree-disagree", pattern: /agree\s+or\s+disagree|opinion\s+essay/i },
  { slug: "discuss-both-views", pattern: /discuss\s+both\s+views|both\s+sides/i },
  { slug: "advantages-disadvantages", pattern: /advantages\s+and\s+disadvantages/i },
  { slug: "problems-solutions", pattern: /problems\s+and\s+solutions/i },
  { slug: "two-part-questions", pattern: /two-part|direct\s+questions/i },
  { slug: "causes-effects", pattern: /causes\s+and\s+effects/i },
  { slug: "causes-solutions", pattern: /causes\s+and\s+solutions/i },
  { slug: "positive-negative-development", pattern: /positive\s+or\s+negative/i },
];

const STEP_KEYWORDS: { step: LessonStepId; pattern: RegExp }[] = [
  { step: "intro", pattern: /introduction|thesis|paraphras/i },
  { step: "body1", pattern: /body\s*(paragraph)?\s*1|topic\s+sentence|supporting/i },
  { step: "body2", pattern: /body\s*(paragraph)?\s*2|second\s+paragraph/i },
  { step: "conclusion", pattern: /conclusion|summar/i },
  { step: "understand", pattern: /understand|question\s+analysis|keywords/i },
];

function inferModuleSlug(text: string): string {
  for (const entry of MODULE_KEYWORDS) {
    if (entry.pattern.test(text)) return entry.slug;
  }
  return "agree-disagree";
}

function inferStep(text: string): LessonStepId {
  for (const entry of STEP_KEYWORDS) {
    if (entry.pattern.test(text)) return entry.step;
  }
  return "intro";
}

function inferChunkType(text: string): "starter" | "structure" | "vocab" | "example" {
  if (/vocab|collocation|lexical|phrase/i.test(text)) return "vocab";
  if (/structure|outline|template/i.test(text)) return "structure";
  if (/example|sample/i.test(text)) return "example";
  return "starter";
}

async function maybeEmbed(text: string): Promise<number[] | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const ai = new GoogleGenAI({ apiKey });
    const res = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: text.slice(0, 2000),
    });
    return res.embeddings?.[0]?.values ?? null;
  } catch {
    return null;
  }
}

export async function ingestToolkitPdf(
  pdfBytes: Uint8Array,
  sourceName = "IELTS_Writing_Task_2_Toolkit.pdf"
): Promise<{ inserted: number }> {
  const extracted = await extractText(pdfBytes, { mergePages: true });
  const rawText = Array.isArray(extracted.text)
    ? extracted.text.join("\n")
    : extracted.text;

  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 30);

  if (paragraphs.length === 0) {
    return { inserted: 0 };
  }

  await db
    .delete(knowledgeChunks)
    .where(eq(knowledgeChunks.sourceName, sourceName));

  let inserted = 0;
  for (const block of paragraphs.slice(0, 200)) {
    const moduleSlug = inferModuleSlug(block);
    const step = inferStep(block);
    const chunkType = inferChunkType(block);
    const embedding = await maybeEmbed(block);

    await db.insert(knowledgeChunks).values({
      sourceName,
      moduleSlug,
      step,
      chunkType,
      content: block,
      metadata: { length: block.length },
      embedding,
    });
    inserted += 1;
  }

  return { inserted };
}

export async function getScopedToolkit(
  moduleSlug: string,
  step: LessonStepId
): Promise<{ fromPdf: boolean; sourceName: string; chunk: ToolkitChunk }> {
  const effectiveModuleSlug =
    moduleSlug === "causes-solutions" || moduleSlug === "problems-solutions"
      ? "causes-effects"
      : moduleSlug;

  const rows = await db
    .select()
    .from(knowledgeChunks)
    .where(
      and(
        eq(knowledgeChunks.moduleSlug, effectiveModuleSlug),
        eq(knowledgeChunks.step, step)
      )
    )
    .limit(20);

  if (rows.length > 0) {
    const starters = rows
      .filter((r) => r.chunkType === "starter" || r.chunkType === "example")
      .map((r) => r.content)
      .slice(0, 5);
    const structure = rows
      .filter((r) => r.chunkType === "structure")
      .map((r) => r.content)
      .slice(0, 4);
    const vocabRows = rows
      .filter((r) => r.chunkType === "vocab")
      .slice(0, 6);

    return {
      fromPdf: true,
      sourceName: rows[0].sourceName,
      chunk: {
        step,
        starters: starters.length > 0 ? starters : rows.slice(0, 3).map((r) => r.content),
        structure,
        vocabulary: vocabRows.map((v) => ({
          term: v.content.split(/[:\-–]/)[0]?.trim() || "Key expression",
          meaning: {
            uz: v.content,
            ru: v.content,
            en: v.content,
          },
        })),
      },
    };
  }

  const mod = getModuleBySlug(moduleSlug);
  const fallback: ToolkitChunk = mod?.toolkit[step] ?? {
    step,
    starters: [],
    structure: [],
    vocabulary: [],
  };

  return {
    fromPdf: false,
    sourceName: "curriculum-baseline",
    chunk: fallback,
  };
}

