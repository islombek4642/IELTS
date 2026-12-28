import { GoogleGenAI, Type } from "@google/genai";
import type { Locale } from "@/lib/i18n/types";
import type { AiFeedbackCard, LessonStepId, ToolkitChunk } from "@/types/ielts";

export class MissingGeminiKeyError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not configured in .env.local");
    this.name = "MissingGeminiKeyError";
  }
}

export interface EvaluationResult {
  passed: boolean;
  scores: {
    taskResponse: number;
    coherence: number;
    lexical: number;
    grammar: number;
  };
  feedback: AiFeedbackCard[];
  detectedWeaknesses: {
    topicKey: string;
    uz: string;
    ru: string;
    en: string;
  }[];
}

export async function evaluateWritingStep(params: {
  prompt: string;
  moduleSlug: string;
  step: LessonStepId;
  studentText: string;
  locale: Locale;
  attemptCount: number;
  recurringMistakes: string[];
  toolkit: ToolkitChunk;
}): Promise<EvaluationResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  const ai = new GoogleGenAI({ apiKey });
  const hintLevel =
    params.attemptCount === 0
      ? "Attempt 1: Ask guiding questions ONLY. Do NOT give away corrected sentences or answers."
      : params.attemptCount === 1
      ? "Attempt 2: Give targeted hints and rules without writing the paragraph."
      : "Attempt 3+: Provide a small pattern example (never a full essay) and clear correction guidance.";

  const systemInstruction = `You are a strict, encouraging personal IELTS Writing Task 2 tutor.
CORE RULE: Never write the essay or paragraph for the student. Teach them to write.
Evaluate the student's draft for step "${params.step}" in module "${params.moduleSlug}".
${hintLevel}
Recurring student weaknesses to watch closely: ${
    params.recurringMistakes.length > 0
      ? params.recurringMistakes.join(", ")
      : "None recorded yet"
  }.
Scoped reference starters/structures: ${JSON.stringify(params.toolkit.starters)}.
Provide all explanations, guiding questions, and rewrite micro-tasks in "${params.locale}" (where uz = Latin Uzbek, ru = Russian, en = English).
Mark passed=true ONLY if the submission genuinely fulfills this step's IELTS criteria.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `IELTS Prompt: ${params.prompt}\n\nStudent Submission (${params.step}):\n${params.studentText}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          passed: { type: Type.BOOLEAN },
          scores: {
            type: Type.OBJECT,
            properties: {
              taskResponse: { type: Type.NUMBER },
              coherence: { type: Type.NUMBER },
              lexical: { type: Type.NUMBER },
              grammar: { type: Type.NUMBER },
            },
            required: ["taskResponse", "coherence", "lexical", "grammar"],
          },
          feedback: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                criterion: { type: Type.STRING },
                status: { type: Type.STRING },
                sentence: { type: Type.STRING },
                issuePart: { type: Type.STRING },
                explanationText: { type: Type.STRING },
                guidingQuestionText: { type: Type.STRING },
                rewriteTaskText: { type: Type.STRING },
              },
              required: [
                "criterion",
                "status",
                "sentence",
                "issuePart",
                "explanationText",
                "guidingQuestionText",
                "rewriteTaskText",
              ],
            },
          },
          detectedWeaknesses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topicKey: { type: Type.STRING },
                uz: { type: Type.STRING },
                ru: { type: Type.STRING },
                en: { type: Type.STRING },
              },
              required: ["topicKey", "uz", "ru", "en"],
            },
          },
        },
        required: ["passed", "scores", "feedback", "detectedWeaknesses"],
      },
    },
  });

  const raw = JSON.parse(response.text ?? "{}") as {
    passed: boolean;
    scores: EvaluationResult["scores"];
    feedback: {
      criterion: AiFeedbackCard["criterion"];
      status: "pass" | "revise";
      sentence: string;
      issuePart: string;
      explanationText: string;
      guidingQuestionText: string;
      rewriteTaskText: string;
    }[];
    detectedWeaknesses: EvaluationResult["detectedWeaknesses"];
  };

  return {
    passed: Boolean(raw.passed),
    scores: raw.scores,
    feedback: (raw.feedback ?? []).map((item) => ({
      criterion: item.criterion,
      status: item.status === "pass" ? "pass" : "revise",
      sentence: item.sentence,
      issuePart: item.issuePart,
      explanation: {
        uz: item.explanationText,
        ru: item.explanationText,
        en: item.explanationText,
      },
      guidingQuestion: {
        uz: item.guidingQuestionText,
        ru: item.guidingQuestionText,
        en: item.guidingQuestionText,
      },
      rewriteTask: {
        uz: item.rewriteTaskText,
        ru: item.rewriteTaskText,
        en: item.rewriteTaskText,
      },
    })),
    detectedWeaknesses: raw.detectedWeaknesses ?? [],
  };
}

