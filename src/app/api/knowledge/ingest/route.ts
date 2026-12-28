import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSessionUser } from "@/lib/auth/session";
import { ingestToolkitPdf } from "@/lib/rag/toolkit";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") ?? "";
    let bytes: Uint8Array;
    let sourceName = "IELTS_Writing_Task_2_Toolkit.pdf";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "PDF file is required" }, { status: 400 });
      }
      sourceName = file.name || sourceName;
      bytes = new Uint8Array(await file.arrayBuffer());
    } else {
      const localPdfPath = path.join(
        process.cwd(),
        "data",
        "IELTS_Writing_Task_2_Toolkit.pdf"
      );
      const buf = await readFile(localPdfPath);
      bytes = new Uint8Array(buf);
    }

    const result = await ingestToolkitPdf(bytes, sourceName);
    return NextResponse.json({ ok: true, sourceName, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to ingest PDF knowledge base",
      },
      { status: 500 }
    );
  }
}

