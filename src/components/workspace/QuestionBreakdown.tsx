"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized, type LessonItem } from "@/types/ielts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLAN_ONLY_MODULES = new Set([
  "problems-solutions",
  "causes-effects",
  "causes-solutions",
  "two-part-questions",
]);

export function QuestionBreakdown({
  moduleSlug,
  lesson,
  onSubmitStep,
  submitting = false,
}: {
  moduleSlug: string;
  lesson: LessonItem;
  onSubmitStep: (text: string) => void;
  submitting?: boolean;
}) {
  const { locale, t } = useI18n();
  const [selectedPosition, setSelectedPosition] = useState<number>(0);
  const isPlanModule = PLAN_ONLY_MODULES.has(moduleSlug);

  const handleSubmit = () => {
    const chosen = lesson.positionOptions[selectedPosition];
    const label = isPlanModule ? "Chosen plan" : "Chosen position";
    const summary = `Key terms: ${lesson.keyTerms.join(", ")}. ${label}: ${
      chosen ? chosen.en : ""
    }`;
    onSubmitStep(summary);
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">{t.workspace.understandGuide}</p>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t.workspace.keyTerms}
        </p>
        <div className="flex flex-wrap gap-2">
          {lesson.keyTerms.map((term) => (
            <Badge key={term} variant="outline" className="px-3 py-1 text-xs">
              {term}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {isPlanModule ? t.workspace.yourPlan : t.workspace.yourPosition}
        </p>
        <div className="space-y-2">
          {lesson.positionOptions.map((option, idx) => {
            const active = selectedPosition === idx;
            return (
              <button
                key={option.en}
                type="button"
                onClick={() => setSelectedPosition(idx)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer",
                  active
                    ? "border-primary bg-accent text-accent-foreground font-medium"
                    : "border-border bg-card hover:bg-secondary"
                )}
              >
                <span>{pickLocalized(option, locale)}</span>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end pt-2">
        <Button type="button" onClick={handleSubmit} disabled={submitting}>
          {t.workspace.submitCheck}
        </Button>
      </div>
    </div>
  );
}
