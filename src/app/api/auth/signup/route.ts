import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth/session";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      fullName?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";
    const fullName = body.fullName?.trim() || "IELTS Learner";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        fullName,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        targetBand: users.targetBand,
        writingLevel: users.writingLevel,
      });

    await db.insert(lessonProgress).values({
      userId: created.id,
      moduleSlug: "agree-disagree",
      lessonSlug: "remote-work-productivity",
      currentStep: "understand",
      unlockedStepIndex: 0,
      status: "in_progress",
      drafts: {},
    });

    await setSessionCookie(created.id);

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Signup failed" },
      { status: 500 }
    );
  }
}

