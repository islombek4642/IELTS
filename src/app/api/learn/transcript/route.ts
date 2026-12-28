import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { learningDrills } from "@/db/schema";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = (await req.json()) as { drillId?: string };
  const drillId = (body.drillId ?? "").trim();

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

  if (drill.passageHtml && drill.passageHtml.trim().length > 20) {
    return NextResponse.json({ transcriptHtml: drill.passageHtml, cached: true });
  }

  if (!drill.audioUrl) {
    return NextResponse.json(
      { error: "No audio URL available for this drill" },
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

  try {
    const audioRes = await fetch(drill.audioUrl);
    if (!audioRes.ok) {
      return NextResponse.json(
        { error: `Failed to fetch audio (${audioRes.status})` },
        { status: 502 }
      );
    }

    const mimeType = audioRes.headers.get("content-type") || "audio/mpeg";
    const buf = Buffer.from(await audioRes.arrayBuffer());
    const ai = new GoogleGenAI({ apiKey });

    const prompt =
      "Transcribe this IELTS Listening audio verbatim. Format cleanly using simple HTML tags (<p>, <strong> for speaker labels, <h4> for section/part headers if any). Do not summarize or omit spoken content. Return only the HTML body without markdown fences.";

    let transcriptHtml = "";

    if (buf.byteLength <= 18 * 1024 * 1024) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: buf.toString("base64"),
                },
              },
              { text: prompt },
            ],
          },
        ],
      });
      transcriptHtml = (response.text ?? "").trim();
    } else {
      const uploaded = await ai.files.upload({
        file: new Blob([buf], { type: mimeType }),
        config: { mimeType },
      });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                fileData: {
                  fileUri: uploaded.uri,
                  mimeType: uploaded.mimeType ?? mimeType,
                },
              },
              { text: prompt },
            ],
          },
        ],
      });
      transcriptHtml = (response.text ?? "").trim();
    }

    transcriptHtml = transcriptHtml
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    if (!transcriptHtml) {
      return NextResponse.json(
        { error: "Empty transcript returned" },
        { status: 502 }
      );
    }

    await db
      .update(learningDrills)
      .set({ passageHtml: transcriptHtml })
      .where(eq(learningDrills.id, drill.id));

    return NextResponse.json({ transcriptHtml, cached: false });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Transcription failed" },
      { status: 500 }
    );
  }
}
