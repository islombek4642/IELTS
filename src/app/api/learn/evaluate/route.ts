import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    skill?: "writing-task-1" | "speaking";
    slug?: string;
    step?: string;
    prompt?: string;
    submission?: string;
    locale?: string;
  };

  const skill = body.skill ?? "writing-task-1";
  const slug = body.slug ?? "";
  const step = body.step ?? "overview";
  const prompt = (body.prompt ?? "").trim();
  const submission = (body.submission ?? "").trim();
  const locale = body.locale ?? "uz";

  if (!submission) {
    return NextResponse.json(
      { error: "Submission cannot be empty" },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction =
    skill === "speaking"
      ? `You are an official IELTS Speaking Examiner & Coach.
Evaluate the student's spoken response (transcribed as text) for "${slug}" (${step}).
Check Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy (including Tense-Timeline variety for Part 2).
Never write the full answer for them. Give targeted feedback, 2-3 upgraded natural phrases they could use, and 1 follow-up examiner question.
Respond in "${locale}" (uz = Latin Uzbek, ru = Russian, en = English).`
      : `You are an official IELTS Writing Task 1 Coach.
Evaluate the student's draft for chart type "${slug}", step "${step}".
CORE RULE: Never write the paragraph for the student. Teach them to report key trends, comparisons, and accurate data.
Step-specific pass criteria for "${step}":
- "intro": Must paraphrase the task prompt in 1–2 sentences (do NOT copy the prompt word-for-word, do NOT include specific numbers/data/trends yet). Set passed=true only if it is an accurate, sufficiently paraphrased introduction.
- "overview": Must summarize the main overall trends, extremes (highest/lowest), or major stages WITHOUT specific raw numbers or percentages. Set passed=true only if it gives a clear big-picture overview.
- "body1" / "body2": Must group key features logically and support comparisons with accurate data from the task. Set passed=true if accurate, coherent, and well-grouped.
- "full": Must be a complete, cohesive Task 1 report (ideally 150+ words) combining intro, overview, and body paragraphs with accurate data and comparisons. Evaluate overall Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammar. Set passed=true if Band >= 6.0 and at least ~140+ words.
Respond in "${locale}" (uz = Latin Uzbek, ru = Russian, en = English).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Task / Prompt: ${prompt}\n\nStudent Response (${step}):\n${submission}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN },
            bandEstimate: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            guidingQuestion: { type: Type.STRING },
            upgradedPhrases: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "passed",
            "bandEstimate",
            "feedback",
            "guidingQuestion",
            "upgradedPhrases",
          ],
        },
      },
    });

    const evaluation = JSON.parse(response.text ?? "{}");
    return NextResponse.json({ evaluation });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI evaluation failed" },
      { status: 500 }
    );
  }
}

