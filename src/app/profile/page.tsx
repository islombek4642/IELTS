"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Check, Flame, LogOut, Target } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const BAND_OPTIONS = ["6.5", "7.0", "7.5", "8.0+"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [targetBand, setTargetBand] = useState("7.5");
  const [writingLevel, setWritingLevel] = useState<
    "beginner" | "intermediate" | "advanced"
  >("beginner");
  const [streakDays, setStreakDays] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/profile")
      .then(async (res) => {
        if (res.status === 401) {
          if (active) {
            setAuthorized(false);
            router.replace("/login?next=/profile");
          }
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then(
        (
          data: {
            user?: {
              email: string;
              fullName: string;
              targetBand: string;
              writingLevel: "beginner" | "intermediate" | "advanced";
              streakDays: number;
            };
          } | null
        ) => {
          if (!active || !data?.user) return;
          setAuthorized(true);
          setEmail(data.user.email);
          setFullName(data.user.fullName);
          setTargetBand(data.user.targetBand);
          setWritingLevel(data.user.writingLevel);
          setStreakDays(data.user.streakDays);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, targetBand, writingLevel }),
      });
      if (res.ok) {
        setSavedNotice(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  };

  if (authorized !== true) {
    return (
      <AppShell>
        <div className="py-12 text-center text-sm text-muted-foreground">
          ...
        </div>
      </AppShell>
    );
  }

  const levels: { key: "beginner" | "intermediate" | "advanced"; label: string }[] =
    [
      { key: "beginner", label: t.onboarding.levels.beginner },
      { key: "intermediate", label: t.onboarding.levels.intermediate },
      { key: "advanced", label: t.onboarding.levels.advanced },
    ];

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Breadcrumbs
            items={[
              { label: t.nav.home, href: "/" },
              { label: t.nav.profile },
            ]}
          />
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.profile.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.profile.subtitle}
          </p>
        </div>

        {/* Profile Identity Card */}
        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-semibold">
                {getInitials(fullName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">{fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="py-1 px-3">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                {streakDays} {t.dashboard.days}
              </Badge>
              <Badge variant="outline" className="py-1 px-3">
                <Target className="h-3.5 w-3.5 text-[var(--warm-bronze)]" />
                Band {targetBand}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Editable Settings Card */}
        <Card>
          <form onSubmit={handleSave}>
            <CardHeader>
              <CardTitle className="text-lg">{t.profile.title}</CardTitle>
              <CardDescription>{t.onboarding.subtitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="profile-fullname">{t.auth.fullName}</Label>
                <Input
                  id="profile-fullname"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div>
                <p className="text-sm font-medium mb-2.5">
                  {t.onboarding.targetBandLabel}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {BAND_OPTIONS.map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setTargetBand(band)}
                      className={cn(
                        "rounded-xl border py-2.5 text-sm font-semibold transition-colors cursor-pointer",
                        targetBand === band
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:bg-secondary"
                      )}
                    >
                      {band}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2.5">
                  {t.onboarding.levelLabel}
                </p>
                <div className="space-y-2">
                  {levels.map((item) => {
                    const selected = writingLevel === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setWritingLevel(item.key)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer",
                          selected
                            ? "border-primary bg-accent text-accent-foreground font-medium"
                            : "border-border bg-card hover:bg-secondary"
                        )}
                      >
                        <span>{item.label}</span>
                        {selected && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                  {t.profile.save}
                </Button>
                {savedNotice && (
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {t.profile.saved}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 sm:flex-initial"
                  asChild
                >
                  <Link href="/progress">
                    <BarChart3 className="h-4 w-4" />
                    {t.profile.viewProgress}
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="flex-1 sm:flex-initial text-destructive hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.logout}
                </Button>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}

