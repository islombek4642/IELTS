import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    targetBand?: string;
    writingLevel?: string;
  };

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  await db
    .update(users)
    .set({
      targetBand: body.targetBand ?? user.targetBand,
      writingLevel: body.writingLevel ?? user.writingLevel,
    })
    .where(eq(users.id, user.id));

  return NextResponse.json({ ok: true, persisted: true });
}

