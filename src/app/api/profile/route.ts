import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    fullName?: string;
    targetBand?: string;
    writingLevel?: string;
  };

  const fullName = body.fullName?.trim() || user.fullName;
  const targetBand = body.targetBand ?? user.targetBand;
  const writingLevel = body.writingLevel ?? user.writingLevel;

  const [updated] = await db
    .update(users)
    .set({ fullName, targetBand, writingLevel })
    .where(eq(users.id, user.id))
    .returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      targetBand: users.targetBand,
      writingLevel: users.writingLevel,
      preferredLocale: users.preferredLocale,
      streakDays: users.streakDays,
    });

  return NextResponse.json({ user: updated });
}

