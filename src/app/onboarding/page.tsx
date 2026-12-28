"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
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
import { cn } from "@/lib/utils";

const BAND_OPTIONS = ["6.5", "7.0", "7.5", "8.0+"];

export default function OnboardingPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [targetBand, setTargetBand] = useState("7.5");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">(
    "beginner"
  );
  const [saving, setSaving] = useState(false);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (!active) return;
        if (!data?.user) {
          setAuthorized(false);
          router.replace("/login?next=/onboarding");
        } else {
          setAuthorized(true);
        }
      })
      .catch(() => {
        if (active) router.replace("/login?next=/onboarding");
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (authorized !== true) {
    return (
      <main className="flex-1 flex items-center justify-center py-12 text-sm text-muted-foreground">
        ...
      </main>
    );
  }

  const handleContinue = async () => {
    setSaving(true);
    window.localStorage.setItem(
      "ielts-mastery-goal",
      JSON.stringify({ targetBand, level })
    );
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetBand, writingLevel: level }),
      });
    } catch {
      // Fall back to localStorage when offline/demo
    } finally {
      setSaving(false);
      router.push("/dashboard");
    }
  };

  const levels: { key: "beginner" | "intermediate" | "advanced"; label: string }[] =
    [
      { key: "beginner", label: t.onboarding.levels.beginner },
      { key: "intermediate", label: t.onboarding.levels.intermediate },
      { key: "advanced", label: t.onboarding.levels.advanced },
    ];

  return (
    <main className="flex-1 flex items-center justify-center py-6 sm:py-10">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <Badge variant="outline" className="w-fit mb-2">
            {t.onboarding.stepLabel}
          </Badge>
          <CardTitle className="text-2xl">{t.onboarding.title}</CardTitle>
          <CardDescription>{t.onboarding.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm font-medium mb-3">
              {t.onboarding.targetBandLabel}
            </p>
            <div className="grid grid-cols-4 gap-2.5">
              {BAND_OPTIONS.map((band) => (
                <button
                  key={band}
                  type="button"
                  onClick={() => setTargetBand(band)}
                  className={cn(
                    "rounded-xl border py-3 text-sm font-semibold transition-colors cursor-pointer",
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
            <p className="text-sm font-medium mb-3">{t.onboarding.levelLabel}</p>
            <div className="space-y-2.5">
              {levels.map((item) => {
                const selected = level === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setLevel(item.key)}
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
        <CardFooter>
          <Button
            size="lg"
            className="w-full"
            onClick={handleContinue}
            disabled={saving}
          >
            {t.onboarding.finishCta}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
